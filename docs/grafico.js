/*
 * CalcDirect — tela da Representação gráfica.
 * Desenha no <canvas> as funções compiladas pelo graphcore.js (sem eval): grade com
 * passos 1-2-5, várias funções coloridas, arrastar para mover, pinça/roda para zoom,
 * leitura ponto a ponto, raízes e corte no eixo y. Guarda as funções e a unidade de
 * ângulo no localStorage (calc.graph). Textos com textContent; eventos ligados aqui.
 */
(function (root) {
  'use strict';
  const G = root.CalcGraph;
  const $ = id => document.getElementById(id);
  const KEY = 'calc.graph';
  const COLORS = ['#1e88e5', '#e53935', '#43a047', '#fb8c00', '#8e24aa', '#00897b', '#d81b60', '#6d4c41'];
  const MAX = 8;
  const body = document.body;
  const canvas = $('gCanvas');
  const ctx = canvas.getContext('2d');

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
  const st = {
    fns: Array.isArray(saved.fns) && saved.fns.length ? saved.fns.slice(0, MAX).map(String) : ['x^2 - 4', '2sin(x)'],
    hidden: Array.isArray(saved.hidden) ? saved.hidden : [],
    deg: saved.deg === true,
    view: { cx: 0, cy: 0, ppu: 0 },   // centro e pixels por unidade
    trace: false, traceX: null, second: false, active: 0
  };
  let compiled = [];
  const fmt = v => {
    if (!Number.isFinite(v)) return '—';
    const a = Math.abs(v);
    const s = a !== 0 && (a >= 1e6 || a < 1e-4) ? v.toExponential(3).replace('e', 'E') : String(+v.toFixed(4));
    return s.replace('-', '−').replace('.', ',');
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ fns: st.fns, hidden: st.hidden, deg: st.deg })); } catch (e) { /* sem storage */ } };

  function compileAll() {
    compiled = st.fns.map(src => {
      if (!src.trim()) return { f: null, err: '' };
      try { return { f: G.compile(src, { deg: st.deg }), err: '' }; } catch (e) { return { f: null, err: typeof e === 'string' ? e : 'expressão inválida' }; }
    });
  }

  // ---------- Desenho ----------
  let W = 0, H = 0, DPR = 1;
  function size() {
    const r = canvas.getBoundingClientRect();
    DPR = Math.min(root.devicePixelRatio || 1, 3);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    canvas.width = W * DPR; canvas.height = H * DPR;
    if (!st.view.ppu) st.view.ppu = Math.min(W, H) / 24; // começa mostrando cerca de −10 a 10 no eixo menor
    draw();
    st.fns.forEach((_, k) => updateInfo(k)); // raízes da área visível, agora que ela tem tamanho
  }
  const sx = x => W / 2 + (x - st.view.cx) * st.view.ppu;
  const sy = y => H / 2 - (y - st.view.cy) * st.view.ppu;
  const ux = px => st.view.cx + (px - W / 2) / st.view.ppu;
  const uy = py => st.view.cy - (py - H / 2) / st.view.ppu;
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';

  function draw() {
    if (!W) return;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const bg = css('--key'), line = css('--line'), ink = css('--ink'), dim = css('--dim');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const step = G.niceStep(1 / st.view.ppu, 90);
    const minor = step / 5;
    const x0 = ux(0), x1 = ux(W), y0 = uy(H), y1 = uy(0);
    // grade fina e grossa
    ctx.lineWidth = 1;
    for (const [s, alpha] of [[minor, 0.35], [step, 1]]) {
      ctx.strokeStyle = line; ctx.globalAlpha = alpha; ctx.beginPath();
      for (let x = Math.ceil(x0 / s) * s; x <= x1; x += s) { const p = Math.round(sx(x)) + 0.5; ctx.moveTo(p, 0); ctx.lineTo(p, H); }
      for (let y = Math.ceil(y0 / s) * s; y <= y1; y += s) { const p = Math.round(sy(y)) + 0.5; ctx.moveTo(0, p); ctx.lineTo(W, p); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // eixos
    const ax = Math.min(Math.max(sy(0), 0), H), ay = Math.min(Math.max(sx(0), 0), W);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(0, Math.round(ax) + 0.5); ctx.lineTo(W, Math.round(ax) + 0.5);
    ctx.moveTo(Math.round(ay) + 0.5, 0); ctx.lineTo(Math.round(ay) + 0.5, H); ctx.stroke();
    // rótulos
    ctx.fillStyle = dim; ctx.font = 'italic 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const lab = v => fmt(Math.abs(v) < step / 1e6 ? 0 : v);
    for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) {
      if (Math.abs(x) < step / 2) continue;
      const ly = Math.min(Math.max(ax + 4, 4), H - 18);
      ctx.fillText(lab(x), sx(x), ly);
    }
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
      if (Math.abs(y) < step / 2) continue;
      const lx = Math.min(Math.max(ay - 6, 30), W - 4);
      ctx.fillText(lab(y), lx, sy(y));
    }
    if (ax > 0 && ax < H && ay > 0 && ay < W) { ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('0', ay - 5, ax + 4); }
    ctx.font = 'italic 15px Georgia, serif'; ctx.fillStyle = ink;
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('x', W - 6, Math.min(Math.max(ax - 4, 18), H - 4));
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('y', Math.min(Math.max(ay + 6, 4), W - 16), 6);
    // curvas
    compiled.forEach((c, i) => {
      if (!c.f || st.hidden.includes(i)) return;
      ctx.strokeStyle = COLORS[i % COLORS.length]; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.beginPath();
      let pen = false, prev = NaN;
      for (let px = 0; px <= W; px += 0.5) {
        const y = c.f(ux(px));
        const py = sy(y);
        if (!Number.isFinite(y) || Math.abs(py) > H * 50) { pen = false; prev = NaN; continue; }
        // assíntota (ex.: 1/x, tan x): salto enorme com troca de sinal interrompe a linha
        if (pen && Number.isFinite(prev) && Math.abs(py - prev) > H * 1.5) pen = false;
        if (pen) ctx.lineTo(px, py); else { ctx.moveTo(px, py); pen = true; }
        prev = py;
      }
      ctx.stroke();
    });
    drawTrace();
  }

  function drawTrace() {
    const out = $('gRead');
    if (!st.trace || st.traceX === null) { out.hidden = true; return; }
    const x = ux(st.traceX);
    const lines = [];
    ctx.setLineDash([4, 4]); ctx.strokeStyle = css('--dim'); ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(Math.round(st.traceX) + 0.5, 0); ctx.lineTo(Math.round(st.traceX) + 0.5, H); ctx.stroke(); ctx.setLineDash([]);
    compiled.forEach((c, i) => {
      if (!c.f || st.hidden.includes(i)) return;
      const y = c.f(x);
      if (!Number.isFinite(y)) return;
      ctx.fillStyle = COLORS[i % COLORS.length]; ctx.strokeStyle = css('--key'); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(st.traceX, sy(y), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      lines.push(`f${sub(i + 1)}: y = ${fmt(y)}`);
    });
    out.textContent = [`x = ${fmt(x)}`, ...lines].join('\n');
    out.hidden = false;
  }
  const sub = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

  // ---------- Lista de funções ----------
  function info(i) {
    const c = compiled[i];
    if (!st.fns[i].trim()) return ['', false];
    if (!c.f) return [`Não entendi: ${c.err}.`, true];
    const parts = [];
    const y0 = c.f(0);
    if (Number.isFinite(y0)) parts.push(`corta o eixo y em ${fmt(y0)}`);
    // área visível do gráfico; antes de ele ter tamanho (ou escondido), usa −10 a 10
    const ready = W > 1 && st.view.ppu > 0;
    const a = ready ? ux(0) : -10, b = ready ? ux(W) : 10;
    const r = G.roots(c.f, a, b, 1500).slice(0, 6);
    if (r.length) parts.push(`raízes visíveis: x ≈ ${r.map(fmt).join('; ')}`);
    else parts.push('sem raízes na área visível');
    return [parts.join(' · '), false];
  }
  function renderList(focusIndex) {
    const ol = $('gList');
    ol.replaceChildren();
    st.fns.forEach((src, i) => {
      const li = document.createElement('li');
      if (i === st.active) li.className = 'on';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'fchip' + (st.hidden.includes(i) ? ' off' : '');
      chip.dataset.color = String(i % COLORS.length);
      chip.textContent = 'f' + sub(i + 1);
      chip.setAttribute('aria-label', (st.hidden.includes(i) ? 'Mostrar' : 'Esconder') + ' a função ' + (i + 1));
      chip.addEventListener('click', () => {
        st.hidden = st.hidden.includes(i) ? st.hidden.filter(h => h !== i) : st.hidden.concat(i);
        save(); renderList(); draw();
      });
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = src;
      inp.placeholder = 'Insira uma expressão';
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      inp.setAttribute('aria-label', 'Função ' + (i + 1));
      if (root.matchMedia && root.matchMedia('(pointer: coarse)').matches) inp.inputMode = 'none'; // usa o teclado da tela
      inp.addEventListener('focus', () => { st.active = i; document.querySelectorAll('#gList li').forEach((l, k) => l.classList.toggle('on', k === i)); });
      inp.addEventListener('input', () => { st.fns[i] = inp.value; refresh(i); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); enter(); } });
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'rm';
      rm.textContent = '✕';
      rm.setAttribute('aria-label', 'Remover a função ' + (i + 1));
      rm.addEventListener('click', () => remove(i));
      const p = document.createElement('p');
      p.className = 'info';
      li.append(chip, inp, rm, p);
      ol.append(li);
    });
    paintChips();
    st.fns.forEach((_, i) => updateInfo(i));
    if (focusIndex !== undefined) { const el = ol.querySelectorAll('input')[focusIndex]; if (el) el.focus(); }
  }
  // as cores dos chips vêm de classes, não de style="" (CSP)
  function paintChips() {
    document.querySelectorAll('.fchip').forEach(c => c.classList.add('c' + c.dataset.color));
  }
  function updateInfo(i) {
    const p = document.querySelectorAll('#gList .info')[i];
    if (!p) return;
    const [txt, err] = info(i);
    p.textContent = txt;
    p.classList.toggle('err', err);
  }
  function refresh(i) { compileAll(); save(); draw(); if (i !== undefined) updateInfo(i); else st.fns.forEach((_, k) => updateInfo(k)); }
  function remove(i) {
    st.fns.splice(i, 1);
    st.hidden = st.hidden.filter(h => h !== i).map(h => (h > i ? h - 1 : h));
    if (!st.fns.length) st.fns.push('');
    st.active = Math.min(st.active, st.fns.length - 1);
    compileAll(); save(); renderList(st.active); draw();
  }
  function enter() {
    const i = st.active;
    compileAll(); save(); draw();
    if (i === st.fns.length - 1 && st.fns[i].trim() && st.fns.length < MAX) {
      st.fns.push(''); st.active = i + 1; renderList(st.active);
    } else renderList();
    if (root.matchMedia('(max-width: 899px)').matches && compiled[i] && compiled[i].f) setView('graph');
  }

  // ---------- Teclado da tela ----------
  const SECOND = { '^2': ['x³', '^3'], '√(': ['∛x', '∛('], '10^(': ['2ˣ', '2^('], 'sin(': ['asin', 'asin('], 'log(': ['log₂', 'log2('] };
  function paint2nd() {
    $('gPad').querySelectorAll('[data-k]').forEach(b => {
      const base = b.dataset.base || b.dataset.k;
      if (!b.dataset.base) { b.dataset.base = b.dataset.k; b.dataset.label = b.textContent; }
      if (SECOND[base]) {
        b.textContent = st.second ? SECOND[base][0] : b.dataset.label;
        b.dataset.k = st.second ? SECOND[base][1] : base;
      }
    });
    const k2 = $('gPad').querySelector('.sec2');
    if (k2) k2.setAttribute('aria-pressed', String(st.second));
  }
  function activeInput() { return document.querySelectorAll('#gList input')[st.active]; }
  function insert(txt) {
    const inp = activeInput();
    if (!inp) return;
    const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, a) + txt + inp.value.slice(b);
    const pos = a + txt.length;
    inp.focus({ preventScroll: true });
    try { inp.setSelectionRange(pos, pos); } catch (e) { /* alguns teclados não deixam */ }
    st.fns[st.active] = inp.value; refresh(st.active);
  }
  function key(k) {
    const inp = activeInput();
    if (k === '2nd') { st.second = !st.second; paint2nd(); return; }
    if (k === 'enter') { enter(); return; }
    if (!inp) return;
    if (k === 'ac') { inp.value = ''; st.fns[st.active] = ''; refresh(st.active); inp.focus(); return; }
    if (k === 'del') {
      const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? inp.value.length;
      const from = a === b ? Math.max(0, a - 1) : a;
      inp.value = inp.value.slice(0, from) + inp.value.slice(b);
      inp.focus({ preventScroll: true });
      try { inp.setSelectionRange(from, from); } catch (e) { /* idem */ }
      st.fns[st.active] = inp.value; refresh(st.active); return;
    }
    insert(k);
    if (st.second) { st.second = false; paint2nd(); }
  }
  document.querySelector('.gfx').addEventListener('pointerdown', e => { if (e.target.closest('[data-k]')) e.preventDefault(); }); // não tira o foco da função
  document.querySelector('.gfx').addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    if (b.closest('.pmenu')) closeMenus();
    key(b.dataset.k);
  });
  function closeMenus(except) {
    [['gTrigBtn', 'gTrig'], ['gFnBtn', 'gFns'], ['gSet', 'gSetMenu']].forEach(([btn, m]) => {
      const open = btn === except && $(m).hidden;
      $(m).hidden = !open; $(btn).setAttribute('aria-expanded', String(open));
    });
  }
  $('gTrigBtn').addEventListener('click', () => closeMenus('gTrigBtn'));
  $('gFnBtn').addEventListener('click', () => closeMenus('gFnBtn'));
  $('gSet').addEventListener('click', () => closeMenus('gSet'));

  // ---------- Visões, ferramentas e opções ----------
  function setView(v) {
    body.dataset.view = v;
    $('vGraph').setAttribute('aria-selected', String(v === 'graph'));
    $('vFx').setAttribute('aria-selected', String(v === 'fx'));
    requestAnimationFrame(size);
  }
  $('vGraph').addEventListener('click', () => setView('graph'));
  $('vFx').addEventListener('click', () => { setView('fx'); });
  $('gTrace').addEventListener('click', () => {
    st.trace = !st.trace;
    body.dataset.trace = st.trace ? 'on' : 'off';
    $('gTrace').setAttribute('aria-pressed', String(st.trace));
    st.traceX = st.trace ? W / 2 : null;
    draw();
  });
  function paintAng() { document.querySelectorAll('[data-ang]').forEach(b => b.setAttribute('aria-checked', String((b.dataset.ang === 'deg') === st.deg))); }
  document.querySelectorAll('[data-ang]').forEach(b => b.addEventListener('click', () => { st.deg = b.dataset.ang === 'deg'; paintAng(); refresh(); }));
  $('gCenter').addEventListener('click', () => { st.view = { cx: 0, cy: 0, ppu: Math.min(W, H) / 24 }; closeMenus(); refresh(); });
  function zoom(f, px, py) {
    px = px ?? W / 2; py = py ?? H / 2;
    const x = ux(px), y = uy(py);
    st.view.ppu = Math.min(Math.max(st.view.ppu * f, 1e-6), 1e9);
    st.view.cx = x - (px - W / 2) / st.view.ppu;
    st.view.cy = y + (py - H / 2) / st.view.ppu;
    draw(); st.fns.forEach((_, k) => updateInfo(k));
  }
  $('gIn').addEventListener('click', () => zoom(1.5));
  $('gOut').addEventListener('click', () => zoom(1 / 1.5));
  $('gFit').addEventListener('click', () => {
    // enquadra: x de −10 a 10 e y conforme os valores das funções nesse trecho
    const ys = [];
    compiled.forEach((c, i) => { if (!c.f || st.hidden.includes(i)) return; for (let x = -10; x <= 10; x += 0.05) { const y = c.f(x); if (Number.isFinite(y)) ys.push(y); } });
    ys.sort((a, b) => a - b);
    const lo = ys.length ? ys[Math.floor(ys.length * 0.02)] : -10, hi = ys.length ? ys[Math.ceil(ys.length * 0.98) - 1] : 10;
    const spanY = Math.max(hi - lo, 1) * 1.2;
    st.view.cx = 0; st.view.cy = (lo + hi) / 2;
    st.view.ppu = Math.min(W / 22, H / spanY);
    draw(); st.fns.forEach((_, k) => updateInfo(k));
  });
  $('gShare').addEventListener('click', () => {
    canvas.toBlob(blob => {
      if (!blob) return;
      const file = new File([blob], 'grafico-calcdirect.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'Gráfico · CalcDirect' }).catch(() => {});
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'grafico-calcdirect.png';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, 'image/png');
  });

  // ---------- Arrastar, pinça e roda ----------
  const pts = new Map();
  let last = null, pinch = null;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (st.trace && pts.size === 1) { st.traceX = e.offsetX; draw(); }
    last = { x: e.offsetX, y: e.offsetY };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  canvas.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoom(d / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch = d; return;
    }
    if (st.trace) { st.traceX = e.offsetX; draw(); return; }
    st.view.cx -= (e.offsetX - last.x) / st.view.ppu;
    st.view.cy += (e.offsetY - last.y) / st.view.ppu;
    last = { x: e.offsetX, y: e.offsetY };
    draw();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size && !st.trace) st.fns.forEach((_, k) => updateInfo(k)); const r = [...pts.values()][0]; if (r) last = r; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY); }, { passive: false });

  // Redesenha ao trocar o tema ou o tamanho da tela
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });

  compileAll();
  paintAng();
  paint2nd();
  setView('graph');
  renderList();
})(self);
