/*
 * CalcDirect — página da fórmula de Bhaskara: liga a tela ao quad.js.
 * Textos entram com textContent (nunca innerHTML); eventos ligados aqui, sem on* no HTML (CSP).
 * Os coeficientes ficam no endereço (#a=1&b=-10&c=9), para recarregar ou compartilhar.
 * O histórico desta página fica no localStorage (chave calc.quad), separado do da calculadora.
 */
(function (root) {
  'use strict';
  const Q = root.CalcQuad;
  const fmt = root.CalcCore.fmt;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  };
  const SVG = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs, cls) => {
    const e = document.createElementNS(SVG, tag);
    Object.keys(attrs).forEach(k => e.setAttribute(k, String(attrs[k])));
    if (cls) e.setAttribute('class', cls);
    return e;
  };

  const HKEY = 'calc.quad', HMAX = 20;
  const store = {
    get() { try { const v = JSON.parse(localStorage.getItem(HKEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } },
    set(v) { try { localStorage.setItem(HKEY, JSON.stringify(v)); } catch (e) { /* sem storage */ } }
  };

  // Exemplos: um de cada caso, incluindo as equações incompletas
  const EXAMPLES = [
    { t: 'Δ = 64', v: [1, -10, 9] },
    { t: 'Δ = 0', v: [1, -4, 4] },
    { t: 'Δ < 0', v: [1, 2, 5] },
    { t: 'sem b', v: [2, 0, -8] },
    { t: 'sem c', v: [1, -5, 0] },
    { t: 'a < 0', v: [-1, 2, 3] }
  ];

  const inputs = ['qA', 'qB', 'qC'].map($);
  let last = null; // { eq, sum } da última conta válida

  const read = () => inputs.map(i => {
    const t = i.value.trim();
    if (!t) return { v: NaN, empty: true };
    try { return { v: Q.parse(t), empty: false }; } catch (e) { return { v: NaN, empty: false, bad: true }; }
  });

  /** Número para o campo de texto, no padrão brasileiro e sem separador de milhar. */
  const toField = v => String(v).replace('.', ',');

  function stepsBox(lines) {
    const box = $('qSteps');
    box.replaceChildren();
    lines.forEach(t => box.append(el('div', t ? null : 'gap', t || ' ')));
  }

  function moreRows(r) {
    const tb = $('qMore');
    tb.replaceChildren();
    const add = (k, v) => { const tr = el('tr'); tr.append(el('th', null, k), el('td', null, v)); tb.append(tr); };
    add('Coeficientes', 'a = ' + fmt(r.a) + ', b = ' + fmt(r.b) + ', c = ' + fmt(r.c));
    add('Discriminante', 'Δ = ' + fmt(r.delta));
    add('Concavidade', r.concavidade === 'cima' ? 'para cima (a > 0)' : 'para baixo (a < 0)');
    add('Vértice', 'V(' + fmt(r.xv) + '; ' + fmt(r.yv) + ')');
    add(r.concavidade === 'cima' ? 'Valor mínimo' : 'Valor máximo', 'y = ' + fmt(r.yv) + ' quando x = ' + fmt(r.xv));
    add('Corta o eixo y em', '(0; ' + fmt(r.c) + ')');
    add('Soma das raízes', '−b ÷ a = ' + fmt(r.soma));
    add('Produto das raízes', 'c ÷ a = ' + fmt(r.produto));
    const f = Q.factored(r, fmt);
    add('Forma fatorada', f ? f + ' = 0' : 'não há (raízes não reais)');
  }

  /* ---------- gráfico (SVG montado por DOM, sem estilo inline) ---------- */
  function plot(r) {
    const svg = $('qPlot');
    svg.replaceChildren();
    const W = 320, H = 210, P = 14;
    const f = x => r.a * x * x + r.b * x + r.c;
    const xs = [];
    if (r.grau === 2) {
      xs.push(r.xv);
      if (r.caso !== 'complexas') xs.push(r.x1, r.x2);
    } else xs.push(r.x);
    let L = Math.min.apply(null, xs), R = Math.max.apply(null, xs);
    const w = Math.max(R - L, r.grau === 2 ? 4 / Math.sqrt(Math.abs(r.a)) : 4);
    const mid = (L + R) / 2;
    L = mid - w * 0.85; R = mid + w * 0.85;
    const N = 160, pts = [];
    for (let i = 0; i <= N; i++) { const x = L + (R - L) * i / N; pts.push([x, f(x)]); }
    let lo = Math.min(0, ...pts.map(p => p[1])), hi = Math.max(0, ...pts.map(p => p[1]));
    if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
    const X = x => P + (x - L) / (R - L) * (W - 2 * P);
    const Y = y => H - P - (y - lo) / (hi - lo) * (H - 2 * P);
    // eixos
    svg.append(sv('line', { x1: P, y1: Y(0), x2: W - P, y2: Y(0) }, 'ax'));
    if (L <= 0 && R >= 0) svg.append(sv('line', { x1: X(0), y1: P, x2: X(0), y2: H - P }, 'ax'));
    svg.append(sv('text', { x: W - P, y: Y(0) - 5, 'text-anchor': 'end' }, 'axl'));
    svg.lastChild.textContent = 'x';
    // curva
    svg.append(sv('polyline', { points: pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ') }, 'curve'));
    // pontos
    const dot = (x, y, cls, label, below) => {
      svg.append(sv('circle', { cx: X(x), cy: Y(y), r: 4.5 }, cls));
      const t = sv('text', { x: X(x), y: Y(y) + (below ? 18 : -9), 'text-anchor': 'middle' }, 'lbl');
      t.textContent = label;
      svg.append(t);
    };
    const up = r.grau === 2 && r.a > 0;
    if (r.grau === 2) {
      if (r.caso === 'duas') { dot(r.x1, 0, 'root', 'x₁', !up); dot(r.x2, 0, 'root', 'x₂', !up); }
      dot(r.xv, r.yv, 'vtx', r.caso === 'dupla' ? 'V = x₁ = x₂' : 'V', up);
    } else dot(r.x, 0, 'root', 'x', false);

    const lg = $('qLegend');
    if (r.grau === 1) lg.textContent = 'Com a = 0 o gráfico é uma reta, que corta o eixo x em x = ' + fmt(r.x) + '.';
    else if (r.caso === 'duas') lg.textContent = 'A parábola corta o eixo x em x₁ = ' + fmt(r.x1) + ' e x₂ = ' + fmt(r.x2) + '; o vértice é V(' + fmt(r.xv) + '; ' + fmt(r.yv) + ').';
    else if (r.caso === 'dupla') lg.textContent = 'A parábola só encosta no eixo x, no vértice V(' + fmt(r.xv) + '; 0).';
    else lg.textContent = 'A parábola não toca o eixo x (Δ < 0); o vértice é V(' + fmt(r.xv) + '; ' + fmt(r.yv) + ').';
    svg.setAttribute('aria-label', lg.textContent);
  }

  function show(ok) {
    $('qGraphCard').hidden = !ok.graph;
    $('qMoreCard').hidden = !ok.more;
    $('qCopy').disabled = $('qSave').disabled = !ok.copy;
  }

  function calc() {
    const v = read();
    const out = $('qOut'), kind = $('qKind');
    // b ou c vazio vale 0 (o termo some); a vazio ou valor inválido aparece como letra
    const shown = v.map((x, i) => (x.bad ? NaN : x.empty ? (i ? 0 : NaN) : x.v));
    $('qEq').textContent = Q.equation(shown[0], shown[1], shown[2], fmt);
    out.classList.remove('err');
    kind.textContent = '';
    last = null;

    const bad = v.findIndex(x => x.bad);
    if (bad >= 0) {
      out.textContent = 'O valor de ' + 'abc'[bad] + ' não é um número (use 2,5 ou −10).';
      out.classList.add('err');
      stepsBox([]); show({});
      return;
    }
    // campo vazio vale 0 (termo que não aparece), mas a vazio não forma equação do 2º grau
    if (v[0].empty) {
      out.textContent = 'Digite o valor de a (o número que acompanha x²).';
      out.classList.add('err');
      stepsBox([]); show({});
      return;
    }
    const [a, b, c] = v.map(x => (x.empty ? 0 : x.v));
    let r;
    try { r = Q.solve(a, b, c); } catch (e) {
      out.textContent = 'Números grandes demais para calcular com precisão.';
      out.classList.add('err');
      stepsBox([]); show({});
      return;
    }

    if (r.grau === 2) {
      if (r.caso === 'duas') {
        out.textContent = 'x₁ = ' + fmt(r.x1) + '   e   x₂ = ' + fmt(r.x2);
        kind.textContent = 'Δ = ' + fmt(r.delta) + ' > 0: duas raízes reais diferentes.';
      } else if (r.caso === 'dupla') {
        out.textContent = 'x₁ = x₂ = ' + fmt(r.x1);
        kind.textContent = 'Δ = 0: uma raiz real (raiz dupla).';
      } else {
        out.textContent = 'Não existem raízes reais';
        kind.textContent = 'Δ = ' + fmt(r.delta) + ' < 0. Raízes complexas: x₁ = ' + Q.complex(r.re, r.im, 1, fmt) + ' e x₂ = ' + Q.complex(r.re, r.im, -1, fmt) + '.';
      }
      moreRows(r);
    } else if (r.grau === 1) {
      out.textContent = 'x = ' + fmt(r.x);
      kind.textContent = 'Com a = 0 não é equação do 2º grau: é do 1º grau, com uma só raiz.';
    } else {
      out.textContent = r.caso === 'todos' ? 'Qualquer x é solução' : 'Nenhum x é solução';
      kind.textContent = r.caso === 'todos' ? 'a = b = c = 0: a igualdade 0 = 0 vale sempre.' : 'a = b = 0 e c ≠ 0: a igualdade ' + fmt(c) + ' = 0 é falsa.';
    }
    stepsBox(Q.steps(r, fmt));
    show({ graph: r.grau >= 1, more: r.grau === 2, copy: true });
    if (r.grau >= 1) plot(r);
    last = { a, b, c, eq: Q.equation(a, b, c, fmt), sum: Q.summary(r, fmt) };
    keepHash(a, b, c);
  }

  /* ---------- endereço (#a=…&b=…&c=…) ---------- */
  let hashTimer = 0;
  function keepHash(a, b, c) {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const h = '#a=' + encodeURIComponent(String(a)) + '&b=' + encodeURIComponent(String(b)) + '&c=' + encodeURIComponent(String(c));
      if (root.location.hash !== h) root.history.replaceState(null, '', h);
    }, 400);
  }
  function fromHash() {
    const m = /^#a=([^&]*)&b=([^&]*)&c=([^&]*)$/.exec(root.location.hash);
    if (!m) return false;
    const vals = m.slice(1).map(x => Number(decodeURIComponent(x)));
    if (!vals.every(Number.isFinite)) return false;
    vals.forEach((x, i) => { inputs[i].value = toField(x); });
    return true;
  }

  /* ---------- histórico ---------- */
  function renderHist() {
    const ul = $('qHist'), list = store.get();
    ul.replaceChildren();
    if (!list.length) ul.append(el('li', 'empty', 'Nenhuma equação salva ainda.'));
    list.slice().reverse().forEach(it => {
      const li = el('li');
      const btn = el('button', null);
      btn.type = 'button';
      btn.append(el('span', 'he', String(it.eq)), el('span', 'hr', String(it.sum)));
      btn.addEventListener('click', () => {
        [it.a, it.b, it.c].forEach((x, i) => { inputs[i].value = toField(Number(x)); });
        calc();
        root.scrollTo({ top: 0, behavior: 'smooth' });
      });
      li.append(btn);
      ul.append(li);
    });
    $('qClear').hidden = !list.length;
  }
  function save() {
    if (!last) return false;
    const list = store.get();
    const top = list[list.length - 1];
    if (!top || top.eq !== last.eq) {
      list.push({ a: last.a, b: last.b, c: last.c, eq: last.eq, sum: last.sum });
      store.set(list.slice(-HMAX));
    }
    renderHist();
    return true;
  }
  const flash = (btn, txt, back) => {
    btn.textContent = txt;
    setTimeout(() => { btn.textContent = back; }, 1500);
  };

  /* ---------- eventos ---------- */
  inputs.forEach(i => {
    i.addEventListener('input', calc);
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); i.blur(); } });
  });
  $('qSave').addEventListener('click', () => { if (save()) flash($('qSave'), 'Salvo!', 'Salvar no histórico'); });
  $('qCopy').addEventListener('click', () => {
    if (!last) return;
    const t = last.eq + ' → ' + last.sum;
    save();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(t).then(() => flash($('qCopy'), 'Copiado!', 'Copiar resultado'), () => {});
    }
  });
  $('qClear').addEventListener('click', () => { store.set([]); renderHist(); });

  const chips = $('qEx');
  EXAMPLES.forEach(x => {
    const b = el('button', 'chip');
    b.type = 'button';
    b.append(el('span', null, Q.equation(x.v[0], x.v[1], x.v[2], fmt)), el('small', null, x.t));
    b.addEventListener('click', () => {
      x.v.forEach((n, i) => { inputs[i].value = toField(n); });
      calc();
    });
    chips.append(b);
  });

  root.addEventListener('hashchange', () => { if (fromHash()) calc(); });
  fromHash();
  calc();
  renderHist();
})(self);
