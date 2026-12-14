/*
 * CalcDirect — núcleo de cálculo.
 * Parser descendente recursivo: não usa eval nem o construtor Function,
 * então nenhuma entrada do usuário é executada como código.
 * Funciona no navegador (window.CalcCore) e no Node (module.exports) para os testes.
 */
(function (root) {
  'use strict';

  function fact(n) {
    if (n < 0 || !Number.isInteger(n)) throw 'n! só para inteiros ≥ 0';
    if (n > 170) return Infinity;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function makeFns(deg) {
    const rad = x => (deg ? x * Math.PI / 180 : x);
    const dg = x => (deg ? x * 180 / Math.PI : x);
    return {
      sin: x => Math.sin(rad(x)), cos: x => Math.cos(rad(x)), tan: x => Math.tan(rad(x)),
      asin: x => dg(Math.asin(x)), acos: x => dg(Math.acos(x)), atan: x => dg(Math.atan(x)),
      ln: Math.log, log: Math.log10, '√': Math.sqrt, abs: Math.abs
    };
  }

  const FN_NAMES = ['asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'abs', 'log', 'ln', '√'];

  function tokens(s, ans) {
    const t = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        if (s[j] === 'E') {
          j++;
          if (s[j] === '−' || s[j] === '+') j++;
          while (j < s.length && /[0-9]/.test(s[j])) j++;
        }
        const n = s.slice(i, j).replace('−', '-');
        if (!/^\d*\.?\d+(E[-+]?\d+)?$|^\d+\.(E[-+]?\d+)?$/.test(n)) throw 'número inválido';
        t.push({ n: parseFloat(n.replace('E', 'e')) });
        i = j;
        continue;
      }
      const f = FN_NAMES.find(k => s.startsWith(k, i));
      if (f) { t.push({ f }); i += f.length; continue; }
      if (s.startsWith('Ans', i)) { t.push({ n: ans }); i += 3; continue; }
      if (c === 'π') { t.push({ n: Math.PI }); i++; continue; }
      if (c === 'e') { t.push({ n: Math.E }); i++; continue; }
      if ('+−×÷^()!%'.includes(c)) { t.push({ o: c }); i++; continue; }
      throw 'símbolo inválido';
    }
    return t;
  }

  /**
   * Avalia uma expressão no formato da calculadora (× ÷ − ^ π √ …).
   * @param {string} s expressão
   * @param {{deg?: boolean, ans?: number}} [opt]
   * @returns {number}
   */
  function evaluate(s, opt) {
    const deg = !opt || opt.deg !== false;
    const ans = (opt && typeof opt.ans === 'number') ? opt.ans : 0;
    const FN = makeFns(deg);
    if (typeof s !== 'string' || s.length > 1000) throw 'expressão inválida';
    const open = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length;
    if (open > 0) s += ')'.repeat(open);
    const t = tokens(s, ans);
    let p = 0;
    const peek = () => t[p];
    const is = o => t[p] && t[p].o === o;
    const startsPrimary = k => k && (k.n !== undefined || k.f || k.o === '(');

    function expr() {
      let v = term();
      while (is('+') || is('−')) {
        const o = t[p++].o, start = p;
        let r = term();
        // "200 + 10%" = 220 (porcentagem do valor anterior), como nas calculadoras de mão.
        // Só vale quando o termo é exatamente "número%"; em "200 + 3×10%" o % continua sendo ÷100.
        if (p - start === 2 && t[start].n !== undefined && t[start + 1].o === '%') r = v * r;
        v = o === '+' ? v + r : v - r;
      }
      return v;
    }
    function term() {
      let v = unary();
      for (;;) {
        if (is('×') || is('÷')) {
          const o = t[p++].o, r = unary();
          if (o === '÷' && r === 0) throw 'divisão por zero';
          v = o === '×' ? v * r : v / r;
        } else if (startsPrimary(peek())) {
          v *= unary(); // multiplicação implícita: 2π, 3(4)
        } else return v;
      }
    }
    function unary() {
      if (is('−')) { p++; return -unary(); }
      if (is('+')) { p++; return unary(); }
      return power();
    }
    function power() {
      const b = postfix();
      if (is('^')) { p++; return Math.pow(b, unary()); }
      return b;
    }
    function postfix() {
      let v = primary();
      while (is('!') || is('%')) v = t[p++].o === '!' ? fact(v) : v / 100;
      return v;
    }
    function primary() {
      const k = t[p++];
      if (!k) throw 'incompleto';
      if (k.n !== undefined) return k.n;
      if (k.f) {
        if (!is('(')) throw 'falta (';
        p++;
        const v = expr();
        if (!is(')')) throw 'falta )';
        p++;
        return FN[k.f](v);
      }
      if (k.o === '(') {
        const v = expr();
        if (!is(')')) throw 'falta )';
        p++;
        return v;
      }
      throw 'incompleto';
    }

    const v = expr();
    if (p < t.length) throw 'expressão inválida';
    if (Number.isNaN(v)) throw 'indefinido';
    return v;
  }

  /** Formata no padrão pt-BR: 1.234,5 — notação E para valores extremos. */
  // opt.exato: não zera valores minúsculos (o conversor precisa mostrar 1 eV = 1,6E−19 J);
  // sem ele, |v| < 10⁻¹² vira 0 para esconder o ruído de contas como cos(90°).
  function fmt(v, opt) {
    if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
    if (!(opt && opt.exato) && Math.abs(v) < 1e-12) v = 0;
    const s = Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-9 && v !== 0)
      ? v.toExponential(9).replace(/\.?0+e/, 'e').replace('e+', 'e').replace('e-', 'e−')
      : String(parseFloat(v.toPrecision(12)));
    const parts = s.replace('-', '−').split('.');
    const ii = /e/.test(s) ? parts[0] : parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return parts[1] !== undefined ? ii + ',' + parts[1].replace('e', 'E') : ii.replace('e', 'E');
  }

  /** Exibe a expressão interna (ponto decimal) no formato pt-BR. */
  function show(s) {
    return s.replace(/\d+(\.\d*)?/g, m => {
      const [a, b] = m.split('.');
      const A = a.length > 3 ? a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : a;
      return b !== undefined ? A + ',' + b : A;
    });
  }

  const api = Object.freeze({ evaluate, fmt, show, fact });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalcCore = api;
})(typeof self !== 'undefined' ? self : this);
