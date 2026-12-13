// Testes do conversor de unidades da CalcDirect (docs/units.js). Sem dependências.
'use strict';
const path = require('node:path');
const U = require(path.join(__dirname, '..', 'docs', 'units.js'));
const { fmt } = require(path.join(__dirname, '..', 'docs', 'core.js'));

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✔' : '✘'} ${msg}`); if (!cond) fail++; };

// [grandeza, valor, de, para, esperado formatado] — inclui os exemplos resolvidos da página
const cases = [
  ['massa', 2.5, 'kg', 'g', '2.500'], ['massa', 4, 'mg', 'kg', '0,000004'], ['massa', 1, 't', 'kg', '1.000'],
  ['volume', 4.5, 'm3', 'dm3', '4.500'], ['volume', 300, 'cm3', 'L', '0,3'], ['volume', 1, 'L', 'mL', '1.000'], ['volume', 1, 'cm3', 'mL', '1'],
  ['pressao', 2, 'atm', 'kPa', '202,65'], ['pressao', 1, 'atm', 'mmHg', '760'], ['pressao', 1, 'atm', 'cmHg', '76'],
  ['pressao', 200, 'mmHg', 'cmHg', '20'], ['pressao', 1, 'atm', 'Pa', '101.325'],
  ['temperatura', 45, 'C', 'F', '113'], ['temperatura', 200, 'K', 'C', '−73,15'], ['temperatura', -40, 'C', 'F', '−40'],
  ['temperatura', 0, 'C', 'K', '273,15'], ['temperatura', 212, 'F', 'C', '100'],
  ['comprimento', 5, 'km', 'dm', '50.000'], ['comprimento', 500, 'mm', 'cm', '50'], ['comprimento', 1, 'm', 'cm', '100'],
  ['energia', 2600, 'kcal', 'kJ', '10.878,4'], ['energia', 1, 'cal', 'J', '4,184'],
  ['tempo', 6, 'h', 's', '21.600'], ['tempo', 600, 's', 'min', '10'],
  ['mol', 1, 'mol', 'ent', '6,02214076E23'], ['mol', 6.02214076e23, 'ent', 'mol', '1']
];
for (const [c, v, de, para, want] of cases) {
  let got;
  try { got = fmt(U.convert(c, v, de, para)); } catch (e) { got = 'ERRO: ' + e; }
  ok(got === want, `${c}: ${v} ${de} → ${para} = ${got}${got === want ? '' : ` (esperado ${want})`}`);
}

// Ida e volta em todas as combinações de unidades de cada grandeza
let roundTrip = true;
for (const cat of U.CATS) for (const a of cat.unidades) for (const b of cat.unidades) {
  const back = U.convert(cat.id, U.convert(cat.id, 123.456, a.id, b.id), b.id, a.id);
  if (Math.abs(back - 123.456) > 1e-9) { roundTrip = false; console.log(`  ida e volta falhou: ${cat.id} ${a.id}↔${b.id}`); }
}
ok(roundTrip, 'ida e volta preserva o valor em todas as combinações');
ok(U.CATS.length === 8, '8 grandezas');
ok(U.CATS.every(c => c.unidades.filter(u => u.si).length === 1), 'cada grandeza tem exatamente uma unidade-padrão do SI');

// Leitura de números no padrão brasileiro
const parses = [['2,5', 2.5], ['1.250,75', 1250.75], ['1.250', 1250], ['-40', -40], ['−3,5', -3.5], ['0,000004', 0.000004], ['6,02E23', 6.02e23], ['2.5', 2.5]];
for (const [t, want] of parses) {
  let got;
  try { got = U.parse(t); } catch (e) { got = 'ERRO'; }
  ok(got === want, `ler "${t}" = ${got}`);
}
for (const t of ['', 'abc', '1,2,3', '2..5', '--1', '1e']) {
  let threw = false;
  try { U.parse(t); } catch { threw = true; }
  ok(threw, `"${t}" é recusado`);
}
let below = false;
try { U.convert('temperatura', -300, 'C', 'K'); } catch (e) { below = e === 'abaixo do zero absoluto'; }
ok(below, '−300 °C é recusado (abaixo do zero absoluto)');

if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes do conversor passaram.');
