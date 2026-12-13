/* Testes da fórmula de Bhaskara (docs/quad.js). Rode: node tests/bhaskara.test.js */
'use strict';
const Q = require('../docs/quad.js');
const { fmt } = require('../docs/core.js');

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '✔ ' : '✘ ') + msg); if (!cond) fails++; };
const eq = (got, want, msg) => ok(got === want, msg + ' = ' + want + (got === want ? '' : ' (veio ' + got + ')'));
const near = (got, want, msg) => ok(Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)), msg + ' ≈ ' + want + ' (veio ' + got + ')');

// Exemplo do pedido: x² − 10x + 9 = 0 → Δ = 64, x₁ = 9, x₂ = 1
let r = Q.solve(1, -10, 9);
eq(r.delta, 64, 'x² − 10x + 9: Δ');
eq(r.caso, 'duas', 'x² − 10x + 9: caso');
eq(r.x1, 9, 'x² − 10x + 9: x₁');
eq(r.x2, 1, 'x² − 10x + 9: x₂');
eq(r.raizDelta, 8, 'x² − 10x + 9: √Δ');
eq(r.xv, 5, 'vértice xᵥ'); eq(r.yv, -16, 'vértice yᵥ');
eq(r.soma, 10, 'soma −b/a'); eq(r.produto, 9, 'produto c/a');
eq(Q.equation(1, -10, 9, fmt), 'x² − 10x + 9 = 0', 'texto da equação');
eq(Q.factored(r, fmt), '(x − 9)(x − 1)', 'forma fatorada');
eq(Q.summary(r, fmt), 'Δ = 64; x₁ = 9; x₂ = 1', 'resumo');
const st = Q.steps(r, fmt);
eq(st[1], 'Δ = (−10)² − 4·1·9', 'passo: substituição');
eq(st[2], 'Δ = 100 − 36', 'passo: potência e produto');
eq(st[3], 'Δ = 64', 'passo: Δ');
eq(st[st.length - 2], 'x₁ = (10 + 8) ÷ 2 = 9', 'passo: x₁');
eq(st[st.length - 1], 'x₂ = (10 − 8) ÷ 2 = 1', 'passo: x₂');

// Δ = 0
r = Q.solve(1, -4, 4);
eq(r.caso, 'dupla', 'x² − 4x + 4: raiz dupla'); eq(r.x1, 2, 'x² − 4x + 4: x'); eq(r.x2, 2, 'x₂ = x₁');
eq(Q.factored(r, fmt), '(x − 2)²', 'fatorada com raiz dupla');
// Δ que deveria ser 0, mas o ponto flutuante deixa resíduo: x² + 0,2x + 0,01
r = Q.solve(1, 0.2, 0.01);
eq(r.caso, 'dupla', 'x² + 0,2x + 0,01: resíduo de Δ tratado como 0'); eq(fmt(r.x1), '−0,1', 'x² + 0,2x + 0,01: x');

// Δ < 0 → complexas
r = Q.solve(1, 2, 5);
eq(r.delta, -16, 'x² + 2x + 5: Δ'); eq(r.caso, 'complexas', 'x² + 2x + 5: sem raízes reais');
eq(Q.complex(r.re, r.im, 1, fmt), '−1 + 2i', 'x₁ complexa'); eq(Q.complex(r.re, r.im, -1, fmt), '−1 − 2i', 'x₂ complexa');
eq(Q.factored(r, fmt), null, 'sem forma fatorada real');
eq(Q.summary(r, fmt), 'Δ = −16; sem raízes reais; x = −1 ± 2i', 'resumo complexo');
r = Q.solve(1, 0, 1);
eq(Q.summary(r, fmt), 'Δ = −4; sem raízes reais; x = ±i', 'x² + 1: x = ±i');

// incompletas e a < 0
r = Q.solve(2, 0, -8);
eq(r.x1, 2, '2x² − 8: x₁'); eq(r.x2, -2, '2x² − 8: x₂');
eq(Q.equation(2, 0, -8, fmt), '2x² − 8 = 0', 'texto sem o termo em x');
eq(Q.factored(r, fmt), '2(x − 2)(x + 2)', 'fatorada com a = 2');
r = Q.solve(1, -5, 0);
eq(r.x1, 5, 'x² − 5x: x₁'); eq(r.x2, 0, 'x² − 5x: x₂'); eq(Q.factored(r, fmt), 'x(x − 5)', 'fatorada com raiz 0');
r = Q.solve(-1, 2, 3);
eq(r.x1, -1, '−x² + 2x + 3: x₁ (do +)'); eq(r.x2, 3, '−x² + 2x + 3: x₂ (do −)'); eq(r.concavidade, 'baixo', 'a < 0: para baixo');
eq(Q.equation(-1, 2, 3, fmt), '−x² + 2x + 3 = 0', 'texto com a = −1');
eq(Q.equation(0.5, -1.25, 0, fmt), '0,5x² − 1,25x = 0', 'texto com decimais');
eq(Q.equation(NaN, NaN, NaN, fmt), 'ax² + bx + c = 0', 'texto com campos vazios');

// 1º grau e casos degenerados
r = Q.solve(0, 2, -6);
eq(r.grau, 1, 'a = 0: 1º grau'); eq(r.x, 3, '2x − 6 = 0: x');
eq(Q.solve(0, 0, 0).caso, 'todos', '0 = 0: todos'); eq(Q.solve(0, 0, 5).caso, 'nenhum', '5 = 0: nenhum');

// precisão: b² muito maior que 4ac (a fórmula escolar perderia algarismos)
r = Q.solve(1, -1e8, 1);
near(r.x1, 1e8, 'x² − 10⁸x + 1: x₁'); near(r.x2, 1e-8, 'x² − 10⁸x + 1: x₂ (forma estável)');
// conferência por soma e produto em vários casos
[[3, -7, 2], [1, 1, -1], [-2.5, 4, 1.5], [1e-3, 5, -2], [7, 0, -63]].forEach(([a, b, c]) => {
  const s = Q.solve(a, b, c);
  near(s.x1 + s.x2, -b / a, `${a},${b},${c}: x₁ + x₂ = −b/a`);
  near(s.x1 * s.x2, c / a, `${a},${b},${c}: x₁ · x₂ = c/a`);
  near(a * s.x1 * s.x1 + b * s.x1 + c, 0, `${a},${b},${c}: f(x₁) = 0`);
});

// leitura pt-BR e entradas recusadas
[['1', 1], ['-10', -10], ['−10', -10], ['2,5', 2.5], ['1.250,5', 1250.5], ['+3', 3], ['1E3', 1000]].forEach(([t, v]) => eq(Q.parse(t), v, 'ler "' + t + '"'));
['', 'abc', '1,2,3', '2..5', '--1', '1e', '1e999'].forEach(t => {
  let threw = false; try { Q.parse(t); } catch (e) { threw = true; }
  ok(threw, '"' + t + '" é recusado');
});
let threw = false; try { Q.solve(NaN, 1, 1); } catch (e) { threw = true; }
ok(threw, 'coeficiente NaN é recusado');
ok(Object.isFrozen(Q), 'API congelada');

if (fails) { console.error('\n' + fails + ' teste(s) falharam.'); process.exit(1); }
console.log('\nTodos os testes da fórmula de Bhaskara passaram.');
