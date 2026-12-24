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
 * Se a consulta falhar ou vier estranha, o arquivo atual é mantido e o deploy segue.
 * Uso: node tools/update_rates.mjs [caminho] (padrão: docs/rates.json)
 */
import { writeFileSync, readFileSync } from 'node:fs';

const OUT = process.argv[2] || 'docs/rates.json';
const URL = 'https://open.er-api.com/v6/latest/USD';
const warn = msg => { console.log(`::warning::Cotações não atualizadas (${msg}). Mantido o ${OUT} atual.`); process.exit(0); };

let data;
try {
  const res = await fetch(URL, { headers: { 'User-Agent': 'CalcDirect (github.com/gerivanc/CalcDirect)' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) warn(`HTTP ${res.status}`);
  data = await res.json();
} catch (e) {
  warn(e.message || String(e));
}

if (data.result !== 'success' || data.base_code !== 'USD' || typeof data.rates !== 'object') warn('resposta em formato inesperado');
const taxas = {};
for (const [k, v] of Object.entries(data.rates)) {
  if (/^[A-Z]{3}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) taxas[k] = v;
}
const n = Object.keys(taxas).length;
if (n < 100 || taxas.USD !== 1 || !taxas.BRL || !taxas.EUR) warn(`só ${n} moedas válidas`);
// Proteção contra dado absurdo: o real precisa estar numa faixa plausível
if (taxas.BRL < 1 || taxas.BRL > 50) warn(`BRL fora da faixa plausível (${taxas.BRL})`);

const iso = s => new Date(s * 1000).toISOString().replace('.000Z', 'Z');
const out = {
  fonte: 'ExchangeRate-API (open.er-api.com)',
  atribuicao: 'Rates By Exchange Rate API',
  link: 'https://www.exchangerate-api.com',
  base: 'USD',
  atualizado: iso(data.time_last_update_unix),
  proxima: iso(data.time_next_update_unix),
  taxas: Object.fromEntries(Object.keys(taxas).sort().map(k => [k, taxas[k]]))
};

let before = '';
try { before = JSON.parse(readFileSync(OUT, 'utf8')).atualizado; } catch { /* primeiro uso */ }
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log(`Cotações: ${n} moedas, 1 USD = ${taxas.BRL} BRL, atualizadas em ${out.atualizado} (antes: ${before || 'nenhuma'}).`);
