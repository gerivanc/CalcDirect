/*
 * CalcDirect — tela do Programador (liga o visor e o teclado ao motor prog.js).
 * Textos sempre com textContent; eventos ligados aqui (CSP sem código embutido).
 * Guarda só base, tamanho da palavra e tipo de deslocamento (localStorage, prefixo calc.).
 */
(function (root) {
  'use strict';
  const P = root.CalcProg;
  const $ = id => document.getElementById(id);
  const KEY = 'calc.prog';
  const WORD_ORDER = ['QWORD', 'DWORD', 'WORD', 'BYTE'];
  const BASE_NAME = { 16: 'HEX', 10: 'DEC', 8: 'OCT', 2: 'BIN' };

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
  const st = {
    base: [16, 10, 8, 2].includes(saved.base) ? saved.base : 10,
    word: WORD_ORDER.includes(saved.word) ? saved.word : 'QWORD',
    shift: saved.shift in P.SHIFTS ? saved.shift : 'aritmetico',
    tokens: [],          // expressão em andamento
    entry: null,         // número sendo digitado (texto na base atual) ou null
    value: 0n,           // valor mostrado (entrada, ou último resultado)
    neg: false,          // sinal da entrada digitada
    done: false,         // acabou de mostrar um resultado
    err: '',
    last: ''             // última conta completa (para a linha de cima)
  };
  const bits = () => P.WORDS[st.word];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ base: st.base, word: st.word, shift: st.shift })); } catch (e) { /* sem storage */ } };

  function entryValue() {
    if (st.entry === null) return st.value;
    const v = P.parseIn(st.entry || '0', st.base);
    return P.wrap(st.neg ? -v : v, bits());
  }
  const lastTok = () => st.tokens[st.tokens.length - 1];
  const needsValue = () => { const t = lastTok(); return !t || t.op || t.p === '('; };

  function render() {
    const v = st.entry !== null ? entryValue() : st.value;
    const b = bits();
    const main = st.entry !== null
      ? (st.neg ? '−' : '') + P.group((st.entry || '0').toUpperCase(), st.base)
      : P.group(P.toBase(v, st.base, b), st.base);
    $('pVal').textContent = st.err || main;
    $('pVal').classList.toggle('err', !!st.err);
    $('pExpr').textContent = st.tokens.length ? P.show(st.tokens, st.base, b) : st.last;
    for (const [base, name] of Object.entries(BASE_NAME)) {
      $('v' + name).textContent = P.group(P.toBase(v, +base, b), +base);
    }
    document.querySelectorAll('.pb').forEach(el => el.setAttribute('aria-checked', String(+el.dataset.base === st.base)));
    $('pWord').textContent = st.word;
    const ok = P.allowed(st.base);
    document.querySelectorAll('#pPad [data-k]').forEach(el => {
      const k = el.dataset.k;
      if (/^[0-9A-F]$/.test(k)) el.disabled = !ok.includes(k);
      if (k === 'dot') el.disabled = true;
    });
    document.querySelectorAll('#mShift [data-shift]').forEach(el => el.setAttribute('aria-checked', String(el.dataset.shift === st.shift)));
    renderBits(v);
  }

  function renderBits(v) {
    const grid = $('pBitGrid');
    if (grid.hidden) return;
    const b = bits();
    if (!grid.childElementCount) {
      for (let nib = 15; nib >= 0; nib--) {
        const box = document.createElement('div');
        box.className = 'nib';
        const row = document.createElement('div');
        row.className = 'bs';
        for (let i = 3; i >= 0; i--) {
          const pos = nib * 4 + i;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bit';
          btn.dataset.pos = String(pos);
          btn.setAttribute('aria-label', 'Bit ' + pos);
          row.append(btn);
        }
        const lab = document.createElement('small');
        lab.textContent = String(nib * 4);
        box.append(row, lab);
        grid.append(box);
      }
    }
    grid.querySelectorAll('.bit').forEach(btn => {
      const pos = +btn.dataset.pos;
      const on = pos < b && P.bitAt(v, pos, b) === 1n;
      btn.textContent = on ? '1' : '0';
      btn.setAttribute('aria-pressed', String(on));
      btn.disabled = pos >= b;
    });
  }

  function commitEntry() {
    if (st.entry !== null) {
      st.tokens.push({ n: entryValue() });
      st.value = entryValue();
      st.entry = null;
      st.neg = false;
    } else if (needsValue()) {
      st.tokens.push({ n: st.value });
    }
  }

  function digit(d) {
    if (!P.allowed(st.base).includes(d)) return;
    if (st.done) { st.tokens = []; st.done = false; st.last = ''; }
    const t = lastTok();
    if (st.entry === null && t && (typeof t.n === 'bigint' || t.p === ')')) st.tokens.push({ op: '×' });
    let next = (st.entry === null || st.entry === '0' ? '' : st.entry) + d;
    // não deixa passar do tamanho da palavra
    try {
      const v = P.parseIn(next, st.base);
      if (v >= (1n << BigInt(bits()))) return;
    } catch (e) { return; }
    st.entry = next;
  }

  function press(k) {
    st.err = '';
    try {
      if (/^[0-9A-F]$/.test(k)) digit(k);
      else if (k === 'ac') { st.tokens = []; st.entry = null; st.value = 0n; st.neg = false; st.done = false; st.last = ''; }
      else if (k === 'del') {
        if (st.done) { st.last = ''; st.done = false; }
        else if (st.entry !== null) { st.entry = st.entry.slice(0, -1); if (!st.entry) { st.entry = null; st.value = 0n; st.neg = false; } }
        else if (st.tokens.length) st.tokens.pop();
      } else if (k === 'neg') {
        if (st.entry !== null) st.neg = !st.neg;
        else { st.value = P.wrap(-st.value, bits()); if (st.done) st.tokens = []; }
      } else if (k === 'NOT') {
        // NOT age na hora sobre o valor atual (como na Calculadora do Windows)
        st.value = P.wrap(~entryValue(), bits());
        st.entry = null; st.neg = false;
        if (st.done) { st.tokens = []; st.done = false; st.last = ''; }
      } else if (k === '(') {
        if (st.done) { st.tokens = []; st.done = false; }
        if (st.entry !== null) commitEntry();
        const t = lastTok();
        if (t && (typeof t.n === 'bigint' || t.p === ')')) st.tokens.push({ op: '×' });
        st.tokens.push({ p: '(' });
      } else if (k === ')') {
        const open = st.tokens.filter(t => t.p === '(').length - st.tokens.filter(t => t.p === ')').length;
        if (open <= 0) return render();
        commitEntry();
        st.tokens.push({ p: ')' });
      } else if (k === '=') {
        if (st.entry === null && !st.tokens.length) return render();
        commitEntry();
        const expr = P.show(st.tokens, st.base, bits());
        const v = P.evaluate(st.tokens, bits(), st.shift);
        st.last = expr + ' =';
        st.value = v; st.tokens = []; st.done = true;
      } else {
        // operador binário: +, −, ×, ÷, %, <<, >>, AND, OR, XOR, NAND, NOR
        if (st.done) { st.tokens = []; st.done = false; st.last = ''; }
        const t = lastTok();
        if (st.entry === null && t && t.op) t.op = k;     // troca o operador
        else { commitEntry(); st.tokens.push({ op: k }); }
      }
    } catch (e) {
      st.err = typeof e === 'string' ? e.charAt(0).toUpperCase() + e.slice(1) : 'Erro';
      st.tokens = []; st.entry = null; st.done = true;
    }
    render();
  }

  // Base de entrada: a entrada atual é convertida para a nova base
  document.querySelector('.pbases').addEventListener('click', e => {
    const b = e.target.closest('.pb');
    if (!b) return;
    const v = entryValue();
    st.base = +b.dataset.base;
    if (st.entry !== null) {
      st.neg = v < 0n && st.base === 10;
      st.entry = st.base === 10 ? (v < 0n ? -v : v).toString(10) : P.toBase(v, st.base, bits());
      if (st.base !== 10) st.neg = false;
    }
    save(); render();
  });
  $('pWord').addEventListener('click', () => {
    st.word = WORD_ORDER[(WORD_ORDER.indexOf(st.word) + 1) % WORD_ORDER.length];
    if (st.entry !== null) { st.value = entryValue(); st.entry = null; st.neg = false; }
    st.value = P.wrap(st.value, bits());
    st.tokens = st.tokens.map(t => typeof t.n === 'bigint' ? { n: P.wrap(t.n, bits()) } : t);
    save(); render();
  });
  const menus = { pBitwise: 'mBitwise', pShift: 'mShift' };
  function toggleMenu(btnId) {
    for (const [b, m] of Object.entries(menus)) {
      const open = b === btnId && $(m).hidden;
      $(m).hidden = !open;
      $(b).setAttribute('aria-expanded', String(open));
    }
  }
  $('pBitwise').addEventListener('click', () => toggleMenu('pBitwise'));
  $('pShift').addEventListener('click', () => toggleMenu('pShift'));
  $('mShift').addEventListener('click', e => {
    const b = e.target.closest('[data-shift]');
    if (!b) return;
    st.shift = b.dataset.shift; save(); toggleMenu(null); render();
  });
  function showBits(on) {
    $('pBitGrid').hidden = !on;
    $('pPad').hidden = on;
    $('pKeys').setAttribute('aria-pressed', String(!on));
    $('pBitsBtn').setAttribute('aria-pressed', String(on));
    render();
  }
  $('pKeys').addEventListener('click', () => showBits(false));
  $('pBitsBtn').addEventListener('click', () => showBits(true));
  $('pBitGrid').addEventListener('click', e => {
    const b = e.target.closest('.bit');
    if (!b || b.disabled) return;
    const v = P.flipBit(entryValue(), +b.dataset.pos, bits());
    if (st.done) { st.tokens = []; st.done = false; st.last = ''; }
    st.value = v; st.neg = false;
    st.entry = st.base === 10 ? null : P.toBase(v, st.base, bits());
    render();
  });
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-k]');
    if (!k || k.disabled) return;
    if (k.closest('.pmenu')) toggleMenu(null);
    press(k.dataset.k);
  });

  // Teclado físico
  const MAP = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%', '(': '(', ')': ')', Enter: '=', '=': '=', Backspace: 'del', Escape: 'ac', Delete: 'ac', '&': 'AND', '|': 'OR', '^': 'XOR', '~': 'NOT', '<': '<<', '>': '>>' };
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = MAP[e.key] || (/^[0-9a-fA-F]$/.test(e.key) ? e.key.toUpperCase() : null);
    if (!k) return;
    e.preventDefault();
    press(k);
  });

  render();
})(self);
