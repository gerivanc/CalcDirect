#!/usr/bin/env node
/*
 * CalcDirect — atualiza docs/rates.json com as cotações do dia (base: dólar americano).
 *
 * Roda no GitHub Actions, no deploy (três vezes por dia). O aparelho de quem usa a calculadora
 * NUNCA fala com o serviço de cotações: só baixa o rates.json do próprio calc.gerivan.me.
 *
 * Fonte: ExchangeRate-API, acesso aberto (https://www.exchangerate-api.com/docs/free).
 * Termos: atribuição obrigatória na página que usa as cotações (feito na moeda.html),
 * dados novos uma vez por dia, consulta limitada (até uma por hora é aceita), cache permitido, redistribuição dos dados não permitida
 * (o arquivo serve só às conversões da própria CalcDirect).
 *
 * Segunda fonte: boletins PTAX do Banco Central (tools/bcb.mjs), para 10 moedas e o real.
 * Ficam separados no arquivo, no campo "bcb": money.js usa os dois e escolhe o mais recente.
 *
 * Cada fonte é independente: se uma falhar ou vier estranha, fica o que o arquivo já tinha
 * dela, e o deploy segue.
 * Uso: node tools/update_rates.mjs [caminho] (padrão: docs/rates.json)
 */
import { writeFileSync, readFileSync } from 'node:fs';
import { buscar, conferir } from './bcb.mjs';

const OUT = process.argv[2] || 'docs/rates.json';
const URL = 'https://open.er-api.com/v6/latest/USD';
const aviso = msg => console.log(`::warning::${msg}`);
const iso = s => new Date(s * 1000).toISOString().replace('.000Z', 'Z');

async function diaria() {
  const res = await fetch(URL, { headers: { 'User-Agent': 'CalcDirect (github.com/gerivanc/CalcDirect)' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.result !== 'success' || data.base_code !== 'USD' || !data.rates || typeof data.rates !== 'object') throw new Error('resposta em formato inesperado');
  const taxas = {};
  for (const [k, v] of Object.entries(data.rates)) {
    if (/^[A-Z]{3}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) taxas[k] = v;
  }
  const n = Object.keys(taxas).length;
  if (n < 100 || taxas.USD !== 1 || !taxas.BRL || !taxas.EUR) throw new Error(`só ${n} moedas válidas`);
  // Proteção contra dado absurdo: o real precisa estar numa faixa plausível
  if (taxas.BRL < 1 || taxas.BRL > 50) throw new Error(`BRL fora da faixa plausível (${taxas.BRL})`);
  return {
    fonte: 'ExchangeRate-API (open.er-api.com)',
    atribuicao: 'Rates By Exchange Rate API',
    link: 'https://www.exchangerate-api.com',
    base: 'USD',
    atualizado: iso(data.time_last_update_unix),
    proxima: iso(data.time_next_update_unix),
    taxas: Object.fromEntries(Object.keys(taxas).sort().map(k => [k, taxas[k]]))
  };
}

let atual = {};
try { atual = JSON.parse(readFileSync(OUT, 'utf8')); } catch { /* primeiro uso */ }
const { bcb: bcbAtual, ...baseAtual } = atual;

let base = baseAtual;
try { base = await diaria(); } catch (e) { aviso(`ExchangeRate-API não atualizada (${e.message}). Mantida a cotação anterior.`); }
if (!base.taxas) { aviso('Sem nenhuma cotação para gravar.'); process.exit(0); }

let bcb = bcbAtual;
try {
  bcb = { fonte: 'Banco Central do Brasil, boletins PTAX (dados abertos, ODbL)', ...conferir(await buscar(), base.taxas) };
} catch (e) { aviso(`Banco Central não atualizado (${e.message}). Mantido o boletim anterior, se houver.`); }

writeFileSync(OUT, JSON.stringify(bcb ? { ...base, bcb } : base, null, 2) + '\n');
console.log(`Cotações: ${Object.keys(base.taxas).length} moedas, 1 USD = ${base.taxas.BRL} BRL, de ${base.atualizado} (antes: ${atual.atualizado || 'nenhuma'}).`);
if (bcb) console.log(`Banco Central: ${Object.keys(bcb.taxas).join(', ')}, 1 USD = ${bcb.taxas.BRL} BRL, de ${bcb.atualizado} (antes: ${bcbAtual ? bcbAtual.atualizado : 'nenhum'}).`);
