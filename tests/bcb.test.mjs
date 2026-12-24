// Testes da leitura dos boletins do Banco Central (tools/bcb.mjs), com dados de exemplo. Sem rede.
import { montar, conferir } from '../tools/bcb.mjs';
let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) fail++; };
const lanca = f => { try { f(); return false; } catch { return true; } };
const b = (hora, pc, pv, cc = 1, cv = 1) => ({ paridadeCompra: pc, paridadeVenda: pv, cotacaoCompra: cc, cotacaoVenda: cv, dataHoraCotacao: hora });

const r = montar({
  USD: [b('2026-12-23 13:05:10.123', 1, 1, 5.64, 5.66), b('2026-12-23 10:05:10.5', 1, 1, 5.5, 5.5)],
  EUR: [b('2026-12-23 10:05:10.5', 1.2, 1.2), b('2026-12-23 13:05:10.123', 1.07, 1.09)],
  JPY: [b('2026-12-23 13:05:10.123', 160, 162)],
  GBP: [b('2026-12-23 10:05:10.5', 1.3, 1.3)]
});
ok(r.atualizado === '2026-12-23T16:05:10Z', 'usa o boletim mais recente e converte Brasília para UTC');
ok(r.taxas.BRL === 5.65, 'real: média de compra e venda do dólar');
ok(Math.abs(r.taxas.EUR - 1 / 1.08) < 1e-7, 'euro (tipo B): inverso da paridade');
ok(r.taxas.JPY === 161, 'iene (tipo A): paridade direta');
ok(!('GBP' in r.taxas), 'moeda sem boletim no mesmo horário fica de fora');
ok(lanca(() => montar({})) && lanca(() => montar({ USD: [b('2026-12-23 13:05:10', 1, 1, 99, 99)] })), 'sem dólar ou com dólar absurdo, recusa');
ok(!('JPY' in conferir(r, { BRL: 5.6, EUR: 0.93, JPY: 100 }).taxas), 'valor 20% longe da outra fonte é descartado');
ok(lanca(() => conferir(r, { BRL: 9 })), 'real muito diferente da outra fonte: recusa tudo');
if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes do Banco Central passaram.');
