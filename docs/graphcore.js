/*
 * CalcDirect — motor da Representação gráfica.
 * Lê funções como "x² − 4", "y = 2sin(x)" ou "f(x) = |x| − 3" e devolve uma função
 * JavaScript montada por um analisador próprio (árvore de closures): NÃO usa eval nem
 * new Function, então o texto digitado nunca é executado como código.
 * Também acha raízes e o ponto em que a curva corta o eixo y.
 * Navegador: window.CalcGraph; Node: module.exports (testes).
 */
(function (root) {
  'use strict';

  const FN = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x),
    ln: Math.log, log: Math.log10, log2: Math.log2, exp: Math.exp,
    sqrt: Math.sqrt, '√': Math.sqrt, cbrt: Math.cbrt, '∛': Math.cbrt, abs: Math.abs,
    floor: Math.floor, ceil: Math.ceil, round: Math.round, sgn: Math.sign
  };
  // nomes mais longos primeiro (asin antes de sin, log2 antes de log…)
  const NAMES = Object.keys(FN).sort((a, b) => b.length - a.length);
  const SUP = { '²': '^2', '³': '^3', '⁴': '^4', '⁻¹': '^(-1)' };

  /** Normaliza o texto digitado: vírgula decimal, símbolos, sobrescritos e "y =". */
  function normalize(src) {
    let s = String(src == null ? '' : src).trim();
    s = s.replace(/^\s*(y|f\s*\(\s*x\s*\))\s*=\s*/i, '');
    s = s.replace(/⁻¹|[²³⁴]/g, m => SUP[m]);
    s = s.replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/,/g, '.');
    s = s.replace(/\bpi\b/gi, 'π').replace(/\s+/g, '');
    return s;
  }

  function tokenize(s) {
    const t = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const n = s.slice(i, j);
        if (!/^(\d+\.?\d*|\.\d+)$/.test(n)) throw 'número inválido';
        t.push({ k: 'n', v: parseFloat(n) });
        i = j;
        continue;
      }
      const lower = s.slice(i).toLowerCase();
      const f = NAMES.find(n => lower.startsWith(n.toLowerCase()));
      if (f) { t.push({ k: 'f', v: f }); i += f.length; continue; }
      if (c === 'x' || c === 'X') { t.push({ k: 'x' }); i++; continue; }
      if (c === 'π') { t.push({ k: 'n', v: Math.PI }); i++; continue; }
      if (c === 'e') { t.push({ k: 'n', v: Math.E }); i++; continue; }
      if ('+-*/^()|!'.includes(c)) { t.push({ k: c }); i++; continue; }
      throw `não entendi “${c}”`;
    }
    return t;
  }

  /**
   * Compila o texto em uma função f(x). Gramática:
   *   soma → termo (( + | - ) termo)*
   *   termo → unário (( * | / | implícita) unário)*
   *   unário → - unário | potência
   *   potência → primário (^ unário)?
   *   primário → número | x | função primário | ( soma ) | | soma |
   * Em graus (opts.deg), sin/cos/tan recebem graus e as inversas devolvem graus.
   */
  function compile(src, opts) {
    const deg = !!(opts && opts.deg);
    const s = normalize(src);
    if (!s) throw 'vazio';
    if (s.length > 500) throw 'expressão longa demais';
    const t = tokenize(s);
    let p = 0;
    let absDepth = 0;
    const is = k => t[p] && t[p].k === k;
    const startsPrimary = () => t[p] && (t[p].k === 'n' || t[p].k === 'x' || t[p].k === 'f' || t[p].k === '(' || (t[p].k === '|' && absDepth === 0));

    function sum() {
      let a = term();
      while (is('+') || is('-')) {
        const op = t[p++].k, l = a, r = term();
        a = op === '+' ? x => l(x) + r(x) : x => l(x) - r(x);
      }
      return a;
    }
    function term() {
      let a = unary();
      for (;;) {
        if (is('*') || is('/')) {
          const op = t[p++].k, l = a, r = unary();
          a = op === '*' ? x => l(x) * r(x) : x => l(x) / r(x);
        } else if (startsPrimary()) {
          const l = a, r = unary();
          a = x => l(x) * r(x); // 2x, 3sin(x), x(x+1)
        } else return a;
      }
    }
    function unary() {
      if (is('-')) { p++; const r = unary(); return x => -r(x); }
      if (is('+')) { p++; return unary(); }
      return power();
    }
    function power() {
      const b = primary();
      if (is('^')) { p++; const e = unary(); return x => Math.pow(b(x), e(x)); }
      return b;
    }
    function primary() {
      const k = t[p++];
      if (!k) throw 'incompleto';
      let f;
      if (k.k === 'n') { const v = k.v; f = () => v; }
      else if (k.k === 'x') f = x => x;
      else if (k.k === '(') {
        f = sum();
        if (is(')')) p++; else if (p < t.length) throw 'falta )';
      } else if (k.k === '|') {
        absDepth++;
        const inner = sum();
        absDepth--;
        if (!is('|')) throw 'falta |';
        p++;
        f = x => Math.abs(inner(x));
      } else if (k.k === 'f') {
        const fn = FN[k.v];
        const arg = is('(') ? primary() : power(); // sin(x) ou sin x / sin 2x
        const trig = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot'].includes(k.v);
        const inv = ['asin', 'acos', 'atan'].includes(k.v);
        if (deg && trig) f = x => fn(arg(x) * Math.PI / 180);
        else if (deg && inv) f = x => fn(arg(x)) * 180 / Math.PI;
        else f = x => fn(arg(x));
      } else throw 'incompleto';
      while (is('!')) { p++; const g = f; f = x => gammaFact(g(x)); }
      return f;
    }

    const f = sum();
    if (p < t.length) throw 'expressão inválida';
    const safe = x => { const y = f(x); return Number.isFinite(y) ? y : NaN; };
    try { safe(1.2345); } catch (e) { throw 'expressão inválida'; }
    return safe;
  }

  // n! para inteiros (≤ 170); fora disso, NaN (o gráfico interrompe a linha)
  function gammaFact(n) {
    if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  /** Raízes de f em [a, b]: troca de sinal + bissecção. */
  function roots(f, a, b, samples) {
    samples = samples || 2000;
    const out = [];
    const h = (b - a) / samples;
    let x0 = a, y0 = f(a);
    for (let k = 1; k <= samples; k++) {
      const x1 = a + k * h, y1 = f(x1);
      if (Number.isFinite(y0) && Number.isFinite(y1)) {
        if (y0 === 0) out.push(x0);
        else if (y0 * y1 < 0 && Math.abs(y1 - y0) < 1e6) {
          let lo = x0, hi = x1, flo = y0;
          for (let it = 0; it < 60; it++) {
            const mid = (lo + hi) / 2, fm = f(mid);
            if (!Number.isFinite(fm)) break;
            if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; }
          }
          const r = (lo + hi) / 2, fr = f(r);
          // troca de sinal sem zero (assíntota de tan x, 1/x) não é raiz
          if (Number.isFinite(fr) && Math.abs(fr) < 1e-6) out.push(r);
        }
      }
      x0 = x1; y0 = y1;
    }
    if (Number.isFinite(y0) && y0 === 0) out.push(x0);
    const clean = out.map(r => Math.abs(r) < 1e-10 ? 0 : r);
    return clean.filter((r, i) => i === 0 || Math.abs(r - clean[i - 1]) > h * 1.5);
  }

  /** Passo “bonito” da grade (1, 2 ou 5 × 10ⁿ) para caber cerca de `px` pixels. */
  function niceStep(unitsPerPx, px) {
    const raw = unitsPerPx * (px || 80);
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / pow;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * pow;
  }

  const api = Object.freeze({ compile, normalize, roots, niceStep });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalcGraph = api;
})(typeof self !== 'undefined' ? self : this);
