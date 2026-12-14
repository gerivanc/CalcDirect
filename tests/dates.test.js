// Testes do Cálculo de data (docs/dates.js). Sem dependências.
'use strict';
const path = require('node:path');
const D = require(path.join(__dirname, '..', 'docs', 'dates.js'));

let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) fail++; };

// O exemplo do print da Calculadora do Windows
const w = D.diff('1995-02-08', '2026-12-14');
ok(D.ymdText(w) === '31 anos; 10 meses; 6 dias' && w.total === 11632, `08/02/1995 → 14/12/2026 = ${D.ymdText(w)} (${w.total} dias)`);
ok(w.semanas === 1661 && w.restoSemanas === 5, '11.632 dias = 1.661 semanas e 5 dias');

const cases = [
  ['2026-01-31', '2026-03-01', '1 mês; 1 dia', 29],
  ['2024-01-31', '2024-02-29', '1 mês', 29], // 31/01 + 1 mês = 29/02 (fim do mês), igual à soma
  ['2024-02-29', '2025-02-28', '1 ano', 365], // 29/02 + 1 ano = 28/02 (ano sem dia 29)
  ['2026-12-14', '2026-12-14', '0 dias', 0],
  ['2000-01-01', '2026-01-01', '26 anos', 9497],
  ['2026-12-14', '1995-02-08', '31 anos; 10 meses; 6 dias', 11632]
];
for (const [a, b, txt, tot] of cases) {
  const r = D.diff(a, b);
  ok(D.ymdText(r) === txt && r.total === tot, `${a} → ${b}: ${D.ymdText(r)} (${r.total} dias)`);
}
ok(D.diff('2026-12-14', '1995-02-08').invertido, 'datas invertidas são aceitas e sinalizadas');

// Somar e subtrair (fim de mês ajustado, como no Windows)
ok(D.add('2026-01-31', 1, 0, 1, 0) === '2026-02-28', '31/01/2026 + 1 mês = 28/02/2026');
ok(D.add('2024-02-29', 1, 1, 0, 0) === '2025-02-28', '29/02/2024 + 1 ano = 28/02/2025');
ok(D.add('2026-12-14', 1, 0, 0, 30) === '2027-01-13', '14/12/2026 + 30 dias = 13/01/2027');
ok(D.add('2026-12-14', -1, 1, 2, 3) === '2025-10-11', '14/12/2026 − (1 ano, 2 meses, 3 dias) = 11/10/2025');
ok(D.add('2026-03-01', -1, 0, 0, 1) === '2026-02-28', '01/03/2026 − 1 dia = 28/02/2026');
let bad = false; try { D.add('2026-12-14', 1, -1, 0, 0); } catch { bad = true; } ok(bad, 'números negativos são recusados');

// Páscoa e feriados nacionais
ok(D.iso(D.easter(2026)) === '2026-04-05' && D.iso(D.easter(2025)) === '2025-04-20' && D.iso(D.easter(2024)) === '2024-03-31', 'Páscoa 2024, 2025 e 2026');
const h26 = D.holidays(2026);
ok(h26.length === 10 && h26.some(h => D.iso(h.n) === '2026-04-03' && h.nome === 'Sexta-feira Santa'), '2026: 10 feriados nacionais, Sexta-feira Santa em 03/04');
ok(h26.some(h => D.iso(h.n) === '2026-11-20'), '20 de novembro é feriado nacional desde 2024');
ok(D.holidays(2023).length === 9, '2023: ainda sem o 20 de novembro');

// Dias úteis (exclui o dia inicial, inclui o final)
const u = D.diff('2026-12-14', '2026-12-21');
ok(u.uteis === 5, 'seg 14/12 → seg 21/12/2026: 5 dias úteis');
const uh = D.diff('2026-12-21', '2027-01-04', true);
ok(uh.uteis === 8 && uh.feriados.length === 2, `21/12/2026 → 04/01/2027 descontando Natal e Ano-Novo: ${uh.uteis} dias úteis`);
const big = D.diff('2026-01-01', '2026-12-31', true);
ok(big.uteis === 252 && big.feriados.length === 8, `2026 (02/01 a 31/12): 260 dias de semana − 8 feriados em dia útil = ${big.uteis} (15/11 cai num domingo)`);

ok(D.longDate('2026-12-14') === 'segunda-feira, 14 de dezembro de 2026', 'data por extenso');
for (const b of ['2026-02-30', '14/12/2026', '', '2026-13-01']) {
  let threw = false; try { D.parse(b); } catch { threw = true; } ok(threw, `"${b}" é recusada`);
}
ok(Object.isFrozen(D), 'API imutável');

if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes do Cálculo de data passaram.');
