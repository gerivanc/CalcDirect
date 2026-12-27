// Testes da digitação da CalcDirect: aperta as teclas do index.html de verdade (sem navegador, com um DOM mínimo).
// Garante que toda tecla da tela tem função por trás.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const docs = f => fs.readFileSync(path.join(__dirname, '..', 'docs', f), 'utf8');

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✔' : '✘'} ${msg}`); if (!cond) fail++; };

const els = {};
const el = () => ({ textContent: '', hidden: false, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, append() {}, replaceChildren() {} });
const self = { localStorage: { getItem: () => null, setItem() {} }, navigator: {} };
const ctx = vm.createContext({ self, localStorage: self.localStorage, navigator: self.navigator,
  document: { getElementById: id => (els[id] = els[id] || el()), createElement: el, createTextNode: t => t, querySelectorAll: () => [] } });
for (const f of ['config.js', 'core.js', 'ui.js']) vm.runInContext(docs(f), ctx, { filename: f });
const ui = self.CalcUI;

const type = keys => { ui.press('ac'); keys.forEach(ui.press); return els.expr.textContent; };
const cases = [
  [['5', 'nPr(', '2', '='], '20'], [['5', 'nCr(', '2', '='], '10'], [['1', '7', ' mod ', '5', '='], '2'], [['3', 'yroot(', '2', '7', '='], '3'],
  [['2', 'sinh(', '0', '='], '0'], [['asinh(', '0', '='], '0'], [['∛(', '8', '='], '2'], [['exp(', '0', '='], '1'], [['10^(', '3', '='], '1.000'],
  [['5', '10^(', '2', '='], '500'],                                    // 5 e 10ˣ = 5×10²
  [['5', '×', 'nPr(', '2', '='], '20'], [['5', 'nPr(', 'nCr(', '2', '='], '10'], [['5', ' mod ', '×', '2', '='], '10'], // troca a operação
  [['3', '−', '5', '=', '+', '3', '='], '1'],                          // continua a partir de um resultado negativo
  [['3', '−', '5', '=', '^2', '='], '4'], [['0', '−', '8', '=', '∛(', '8', '='], '2'],
  [['2', '×', '3', '=', 'nCr(', '2', '='], '15'],                      // resultado vira o primeiro número
  [['3', 'yroot(', '8', 'neg', '='], '−2'], [['sin(', '3', '0', '='], '0,5']
];
for (const [k, want] of cases) { const got = type(k); ok(got === want, `${k.join(' ')} → ${got}${got === want ? '' : ` (esperado ${want})`}`); }

ok(type(['5', 'nPr(', 'del']) === '5' && type(['5', ' mod ', 'del']) === '5' && type(['asinh(', 'del']) === '' && type(['3', 'yroot(', 'del']) === '3', '⌫ apaga a função ou a operação inteira');
ok(type(['5', 'nPr(', '2']) === '5 nPr 2' && type(['3', 'yroot(', '8']) === '3 ⁿ√ 8', 'o visor mostra "5 nPr 2" e "3 ⁿ√ 8"');
type(['5', 'nCr(', '2']); ok(els.prev.textContent === '10', 'resultado ao vivo em 5 nCr 2');

// Toda tecla do index.html precisa produzir uma conta válida
const keys = [...new Set([...docs('index.html').matchAll(/data-k="([^"]+)"/g)].map(m => m[1]))];
const soloOk = ['ac', 'del', '=', 'par', '.', 'neg', '00'];
for (const k of keys.filter(x => !soloOk.includes(x))) {
  // número, tecla, número (ou só tecla + número para funções e constantes)
  const infixo = /^( mod |nPr\(|nCr\(|yroot\(|[+−×÷^%]|E)$/.test(k);
  const seq = infixo ? ['4', k, '1', '='] : ['^2', '!', 'inv'].includes(k) ? ['4', k, '='] : /\($/.test(k) ? [k, '1', '='] : [k, '='];
  type(seq);
  ok(!els.prev.textContent, `tecla ${k.trim()}: ${seq.join(' ')} → ${els.expr.textContent}${els.prev.textContent ? ' ERRO ' + els.prev.textContent : ''}`);
}
ok(keys.length >= 47, `${keys.length} teclas conferidas no index.html`);

if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes da digitação passaram.');
