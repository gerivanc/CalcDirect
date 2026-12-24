#!/usr/bin/env node
/*
 * CalcDirect — último boletim de câmbio (PTAX) do Banco Central do Brasil.
 *
 * Fonte: dados abertos do BCB, "Taxas de Câmbio - todos os boletins diários" (licença ODbL).
 * Só 10 moedas e o real. O BCB publica boletins em dias úteis, até o começo da tarde.
 * Usa a "paridade" (moeda x dólar): tipo A = quanto vale 1 dólar na moeda; tipo B = o inverso.
 * Consulta manual: node tools/bcb.mjs
 */
import { pathToFileURL } from 'node:url';

export const TIPOS = { AUD: 'B', CAD: 'A', CHF: 'A', DKK: 'A', EUR: 'B', GBP: 'B', JPY: 'A', NOK: 'A', SEK: 'A' };
const API = 'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/';
const MEIA_HORA = 30 * 60e3;

const instante = b => Date.parse(String(b.dataHoraCotacao).trim().replace(' ', 'T').replace(/(\.\d{1,3})\d*$/, '$1') + '-03:00'); // hora de Brasília
const media = (a, b) => (typeof a === 'number' && typeof b === 'number' && a > 0 && b > 0 ? (a + b) / 2 : NaN);
const arred = v => Number(v.toPrecision(8));

/** Recebe { USD: [boletins], EUR: [boletins]… } e devolve { atualizado, taxas } (base: 1 dólar). */
export function montar(boletins) {
  const usd = (boletins.USD || []).filter(b => !Number.isNaN(instante(b))).sort((a, b) => instante(b) - instante(a))[0];
  if (!usd) throw new Error('nenhum boletim do dólar');
  const quando = instante(usd);
  const real = media(usd.cotacaoCompra, usd.cotacaoVenda);
  if (!(real >= 1 && real <= 50)) throw new Error(`dólar fora da faixa plausível (${real})`);
  const taxas = { BRL: arred(real) };
  for (const [moeda, tipo] of Object.entries(TIPOS)) {
    // Só entra a moeda com boletim do mesmo horário do dólar, para não misturar momentos
    const dist = b => Math.abs(instante(b) - quando);
    const b = (boletins[moeda] || []).filter(x => dist(x) <= MEIA_HORA).sort((x, y) => dist(x) - dist(y))[0];
    const p = b ? media(b.paridadeCompra, b.paridadeVenda) : NaN;
    if (p > 0) taxas[moeda] = arred(tipo === 'A' ? p : 1 / p);
  }
  return { atualizado: new Date(quando).toISOString().replace(/\.\d{3}Z$/, 'Z'), taxas };
}

/** Tira o que estiver mais de 20% longe da outra fonte (erro de leitura ou de publicação). */
export function conferir(bcb, taxasBase) {
  const perto = ([k, v]) => taxasBase[k] > 0 && Math.abs(v / taxasBase[k] - 1) <= 0.2;
  const taxas = Object.fromEntries(Object.entries(bcb.taxas).filter(perto));
  if (!taxas.BRL) throw new Error('real muito diferente da outra fonte');
  return { ...bcb, taxas };
}

export async function buscar(agora = new Date()) {
  const dia = ms => { const [a, m, d] = new Date(ms - 3 * 36e5).toISOString().slice(0, 10).split('-'); return `'${m}-${d}-${a}'`; };
  const de = dia(+agora - 7 * 864e5), ate = dia(+agora);   // uma semana cobre feriados e fins de semana
  const boletins = {};
  await Promise.all(['USD', ...Object.keys(TIPOS)].map(async moeda => {
    const url = `${API}CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)`
      + `?@moeda='${moeda}'&@dataInicial=${de}&@dataFinalCotacao=${ate}&$format=json`;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'CalcDirect (github.com/gerivanc/CalcDirect)' }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      boletins[moeda] = (await res.json()).value;
    } catch (e) { console.log(`::warning::Banco Central, ${moeda}: ${e.message}`); }
  }));
  return montar(boletins);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { console.log(JSON.stringify(await buscar(), null, 2)); }
  catch (e) { console.log(`::warning::Banco Central sem cotação (${e.message})`); }
}
