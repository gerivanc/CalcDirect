// Testes da Representação gráfica (docs/graphcore.js). Sem dependências.
'use strict';
const path = require('node:path');
const G = require(path.join(__dirname, '..', 'docs', 'graphcore.js'));

let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) fail++; };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const at = (src, x, opts) => { try { return G.compile(src, opts)(x); } catch (e) { return 'ERRO: ' + e; } };

const cases = [
  ['x^2 - 4', 3, 5], ['x² − 4', 3, 5], ['y = 2x + 1', 2, 5], ['f(x) = x³', 2, 8],
  ['2sin(x)', Math.PI / 2, 2], ['sin x', Math.PI / 2, 1], ['3(x+1)', 1, 6], ['x(x+1)', 2, 6],
  ['|x| - 3', -5, 2], ['abs(x)', -2, 2], ['√(x)', 9, 3], ['sqrt(x)', 16, 4], ['∛(x)', 27, 3],
  ['ln(e)', 0, 1], ['log(x)', 1000, 3], ['log2(x)', 8, 3], ['exp(x)', 0, 1], ['e^x', 1, Math.E],
  ['10^x', 2, 100], ['2^x', 10, 1024], ['1/x', 4, 0.25], ['-x^2', 3, -9], ['2^3^2', 0, 512],
  ['π', 0, Math.PI], ['pi*x', 1, Math.PI], ['0,5x', 4, 2], ['x!', 5, 120], ['floor(x)', 2.7, 2],
  ['sinh(x)', 0, 0], ['tan(x)', 0, 0], ['sgn(x)', -3, -1]
];
for (const [src, x, want] of cases) {
  const got = at(src, x);
  ok(typeof got === 'number' && near(got, want), `${src} em x = ${+x.toFixed(4)} → ${got}`);
}
ok(near(at('sin(x)', 90, { deg: true }), 1) && near(at('asin(x)', 1, { deg: true }), 90), 'modo graus: sin(90°) = 1 e asin(1) = 90°');
ok(Number.isNaN(at('√(x)', -1)) && Number.isNaN(at('1/x', 0)) && Number.isNaN(at('ln(x)', 0)), 'fora do domínio vira NaN (a linha é interrompida)');

for (const bad of ['', 'x +', '2**x', 'alert(1)', 'sin(', 'x)', 'constructor', '|x']) {
  let threw = false;
  try { G.compile(bad); } catch { threw = true; }
  ok(threw, `"${bad}" é recusado`);
}

// Raízes e grade
const r = G.roots(G.compile('x^2 - 4'), -10, 10);
ok(r.length === 2 && near(r[0], -2) && near(r[1], 2), `raízes de x² − 4: ${r.map(v => +v.toFixed(6))}`);
const r2 = G.roots(G.compile('sin(x)'), -7, 7);
ok(r2.length === 5 && near(r2[2], 0), `sin(x) tem 5 raízes em [−7, 7]: ${r2.map(v => +v.toFixed(4))}`);
ok(G.roots(G.compile('1/x'), -5, 5).length === 0, '1/x não tem raiz (a assíntota não conta)');
const rt = G.roots(G.compile('tan(x)'), -5, 5);
ok(rt.length === 3 && near(rt[0], -Math.PI) && near(rt[2], Math.PI), `tan(x) em [−5, 5]: só −π, 0 e π (sem as assíntotas ±π/2): ${rt.map(v => +v.toFixed(4))}`);
ok(G.niceStep(0.05, 80) === 5 && G.niceStep(0.01, 80) === 1 && G.niceStep(0.003, 80) === 0.2, 'passos da grade 1, 2 e 5 × 10ⁿ');
ok(Object.isFrozen(G), 'API imutável');

if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes da Representação gráfica passaram.');
