/*
 * CalcDirect — equação do 2º grau (fórmula de Bhaskara): ax² + bx + c = 0.
 * Funções puras, sem DOM e sem eval: rodam no navegador (CalcQuad) e no Node (testes).
 *
 *   Δ = b² − 4ac        x = (−b ± √Δ) ÷ 2a
 *
 * As raízes são calculadas pela forma numericamente estável
 * (q = −(b + sinal(b)·√Δ) ÷ 2; uma raiz = q ÷ a, a outra = c ÷ q), que evita
 * perder precisão quando b² é muito maior que 4ac. O resultado é o mesmo da
 * fórmula escolar, só que sem o cancelamento de algarismos do ponto flutuante.
 */
(function (root) {
  'use strict';

  /** Lê um número no padrão brasileiro: "2,5", "1.250,75", "−3", "6,02E23". */
  function parse(txt) {
    let s = String(txt == null ? '' : txt).trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[eE]/, 'E');
    if (!s) throw 'vazio';
    if (s.includes(',')) s = s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(E[-+]?\d+)?$/.test(s)) throw 'número inválido';
    const v = parseFloat(s.replace('E', 'e'));
    if (!Number.isFinite(v)) throw 'número grande demais';
    return v;
  }

  /** Arredonda o ruído do ponto flutuante (15 algarismos significativos). */
  const clean = v => (v === 0 ? 0 : Number(v.toPrecision(15)));

  /**
   * Resolve ax² + bx + c = 0.
   * Retorna sempre um objeto com `grau`:
   *   2 → equação do 2º grau: delta, caso ('duas' | 'dupla' | 'complexas'), raízes,
   *       vértice, concavidade, soma e produto (relações de Girard);
   *   1 → a = 0 e b ≠ 0: equação do 1º grau, x = −c ÷ b;
   *   0 → a = b = 0: 'todos' (0 = 0, qualquer x serve) ou 'nenhum' (c = 0 é falso).
   */
  function solve(a, b, c) {
    [a, b, c].forEach(v => { if (typeof v !== 'number' || !Number.isFinite(v)) throw 'coeficiente inválido'; });

    if (a === 0) {
      if (b !== 0) return { grau: 1, a, b, c, x: clean(-c / b) };
      return { grau: 0, a, b, c, caso: c === 0 ? 'todos' : 'nenhum' };
    }

    const bb = b * b, ac4 = 4 * a * c;
    let delta = bb - ac4;
    // Δ que deveria ser zero mas sobrou resíduo do ponto flutuante (ex.: 0,1 e 0,0025)
    if (Math.abs(delta) <= 1e-12 * Math.max(bb, Math.abs(ac4))) delta = 0;
    if (!Number.isFinite(delta)) throw 'número grande demais';

    const r = {
      grau: 2, a, b, c,
      delta: clean(delta),
      xv: clean(-b / (2 * a)),
      yv: clean(-delta / (4 * a)),
      concavidade: a > 0 ? 'cima' : 'baixo',
      soma: clean(-b / a),
      produto: clean(c / a)
    };

    if (delta > 0) {
      const sq = Math.sqrt(delta);
      const q = -(b + (b >= 0 ? sq : -sq)) / 2;
      const rq = q / a, rc = c / q;
      // x₁ é sempre a raiz do "+": (−b + √Δ) ÷ 2a; x₂ a do "−"
      const plus = b >= 0 ? rc : rq, minus = b >= 0 ? rq : rc;
      return Object.assign(r, { caso: 'duas', raizDelta: clean(sq), x1: clean(plus), x2: clean(minus) });
    }
    if (delta === 0) {
      const x = clean(-b / (2 * a));
      return Object.assign(r, { caso: 'dupla', raizDelta: 0, x1: x, x2: x });
    }
    const im = Math.sqrt(-delta) / (2 * Math.abs(a));
    return Object.assign(r, { caso: 'complexas', raizDelta: clean(Math.sqrt(-delta)), re: clean(-b / (2 * a)), im: clean(im) });
  }

  /* ---------- texto (usa o formatador pt-BR do núcleo) ---------- */

  /**
   * Monta a equação para exibir, ex.: "x² − 10x + 9 = 0".
   * Coeficiente ausente (NaN/null) aparece como letra: "ax² + bx + c = 0".
   */
  function equation(a, b, c, fmt) {
    const terms = [];
    const put = (v, letter, x) => {
      if (v == null || Number.isNaN(v)) { terms.push({ neg: false, txt: letter + x }); return; }
      if (v === 0) return;
      const abs = Math.abs(v);
      const k = x && abs === 1 ? '' : fmt(abs);
      terms.push({ neg: v < 0, txt: k + x });
    };
    put(a, 'a', 'x²'); put(b, 'b', 'x'); put(c, 'c', '');
    if (!terms.length) return '0 = 0';
    return terms.map((t, i) => (i === 0 ? (t.neg ? '−' : '') : (t.neg ? ' − ' : ' + ')) + t.txt).join('') + ' = 0';
  }

  /** Número complexo re ± im·i em texto. */
  function complex(re, im, sign, fmt) {
    const i = (im === 1 ? '' : fmt(im)) + 'i';
    if (re === 0) return (sign < 0 ? '−' : '') + i;
    return fmt(re) + (sign < 0 ? ' − ' : ' + ') + i;
  }

  /** Forma fatorada a(x − x₁)(x − x₂); null quando as raízes não são reais. */
  function factored(r, fmt) {
    if (r.grau !== 2 || r.caso === 'complexas') return null;
    const k = r.a === 1 ? '' : r.a === -1 ? '−' : fmt(r.a);
    const f = x => (x === 0 ? 'x' : '(x ' + (x > 0 ? '− ' : '+ ') + fmt(Math.abs(x)) + ')');
    if (r.caso === 'dupla') return k + (r.x1 === 0 ? 'x²' : f(r.x1) + '²');
    return k + (r.x2 === 0 ? f(r.x2) + f(r.x1) : f(r.x1) + f(r.x2)); // raiz 0 vira o fator x, na frente
  }

  /** Passo a passo da fórmula de Bhaskara, uma linha por item. */
  function steps(r, fmt) {
    const p = v => (v < 0 ? '(' + fmt(v) + ')' : fmt(v));
    if (r.grau === 1) {
      return [
        'a = 0: a equação é do 1º grau (bx + c = 0)',
        'x = −c ÷ b',
        'x = ' + p(-r.c) + ' ÷ ' + p(r.b),
        'x = ' + fmt(r.x)
      ];
    }
    if (r.grau === 0) return ['a = 0 e b = 0: sobra ' + fmt(r.c) + ' = 0'];

    const a2 = clean(2 * r.a), mb = clean(-r.b);
    const out = [
      'Δ = b² − 4·a·c',
      'Δ = ' + p(r.b) + '² − 4·' + p(r.a) + '·' + p(r.c),
      'Δ = ' + fmt(clean(r.b * r.b)) + ' − ' + p(clean(4 * r.a * r.c)),
      'Δ = ' + fmt(r.delta),
      '',
      'x = (−b ± √Δ) ÷ 2a'
    ];
    if (r.caso === 'complexas') {
      out.push(
        'x = (' + fmt(mb) + ' ± √' + p(r.delta) + ') ÷ ' + p(a2),
        '√' + p(r.delta) + ' = ' + (r.raizDelta === 1 ? '' : fmt(r.raizDelta)) + 'i  (raiz de número negativo)',
        'x₁ = ' + complex(r.re, r.im, 1, fmt),
        'x₂ = ' + complex(r.re, r.im, -1, fmt)
      );
    } else if (r.caso === 'dupla') {
      out.push(
        'x = (' + fmt(mb) + ' ± √0) ÷ ' + p(a2),
        'x = ' + p(mb) + ' ÷ ' + p(a2),
        'x₁ = x₂ = ' + fmt(r.x1)
      );
    } else {
      out.push(
        'x = (' + fmt(mb) + ' ± √' + fmt(r.delta) + ') ÷ ' + p(a2),
        'x = (' + fmt(mb) + ' ± ' + fmt(r.raizDelta) + ') ÷ ' + p(a2),
        'x₁ = (' + fmt(mb) + ' + ' + fmt(r.raizDelta) + ') ÷ ' + p(a2) + ' = ' + fmt(r.x1),
        'x₂ = (' + fmt(mb) + ' − ' + fmt(r.raizDelta) + ') ÷ ' + p(a2) + ' = ' + fmt(r.x2)
      );
    }
    return out;
  }

  /** Resumo em uma linha (para copiar e para o histórico). */
  function summary(r, fmt) {
    if (r.grau === 1) return 'x = ' + fmt(r.x);
    if (r.grau === 0) return r.caso === 'todos' ? 'qualquer x é solução' : 'sem solução';
    const d = 'Δ = ' + fmt(r.delta) + '; ';
    if (r.caso === 'duas') return d + 'x₁ = ' + fmt(r.x1) + '; x₂ = ' + fmt(r.x2);
    if (r.caso === 'dupla') return d + 'x₁ = x₂ = ' + fmt(r.x1);
    const i = (r.im === 1 ? '' : fmt(r.im)) + 'i';
    return d + 'sem raízes reais; x = ' + (r.re === 0 ? '±' + i : fmt(r.re) + ' ± ' + i);
  }

  const api = Object.freeze({ parse, solve, equation, complex, factored, steps, summary });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalcQuad = api;
})(typeof self !== 'undefined' ? self : this);
