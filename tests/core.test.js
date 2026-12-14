// Testes do núcleo da CalcDirect (parser, formatação pt-BR, erros). Sem dependências.
'use strict';
const path = require('node:path');
const core = require(path.join(__dirname, '..', 'docs', 'core.js'));

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✔' : '✘'} ${msg}`); if (!cond) fail++; };

// [expressão, esperado formatado, graus?]
const cases = [
  ['2+3×4', '14'], ['(2+3)×4', '20'], ['2^3^2', '512'], ['−2^2', '−4'],
  ['5!', '120'], ['50%', '0,5'], ['200×10%', '20'], ['200+10%', '220'], ['200−10%', '180'], ['200+3×10%', '200,3'], ['(200)+10%', '220'],
  ['sin(30', '0,5'], ['cos(60)×2', '1'], ['tan(45', '1'], ['asin(1', '90'],
  ['sin(π÷2', '1', false],
  ['√(16)+log(100', '6'], ['ln(e', '1'], ['abs(−7', '7'],
  ['2π', '6,28318530718'], ['3(4)', '12'], ['1.5E3+1', '1.501'], ['10−−2', '12'],
  ['0.1+0.2', '0,3'], ['1000000', '1.000.000'], ['1÷3', '0,333333333333'],
  ['10^20', '1E20'], ['1÷10^12', '1E−12'], ['−10^20', '−1E20'], ['171!', '∞']
];
for (const [e, want, deg = true] of cases) {
  let got;
  try { got = core.fmt(core.evaluate(e, { deg })); } catch (err) { got = 'ERRO: ' + err; }
  ok(got === want, `${e} = ${got}${got === want ? '' : ` (esperado ${want})`}`);
}

ok(core.fmt(core.evaluate('Ans×2', { ans: 21 })) === '42', 'Ans×2 com Ans=21 = 42');

for (const e of ['1÷0', '2+', '3!!x', '(−1)!', '1..2', 'alert(1)', ')', 'sin', '']) {
  let threw = false;
  try { core.evaluate(e); } catch { threw = true; }
  ok(threw, `"${e}" → rejeitado`);
}

ok(core.show('1234.5×1000') === '1.234,5×1.000', 'show() formata pt-BR');
ok(Object.isFrozen(core), 'API do núcleo é imutável');

ok(core.fmt(1.602176634e-19) === '0', 'fmt() zera ruído abaixo de 10⁻¹² na calculadora');
ok(core.fmt(1.602176634e-19, { exato: true }) === '1,602176634E−19', 'fmt(v, { exato: true }) preserva valores minúsculos no conversor');

if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes passaram.');
