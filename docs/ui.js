/*
 * CalcDirect — interface: estado, teclas, visor, histórico e menus.
 * Nenhum HTML vindo do usuário é interpretado: o histórico é montado com textContent.
 */
(function (root) {
  'use strict';
  const C = root.CalcConfig;
  const core = root.CalcCore;
  const $ = id => document.getElementById(id);

  const store = {
    get(k, d) { try { const v = localStorage.getItem(C.storagePrefix + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(C.storagePrefix + k, JSON.stringify(v)); } catch (e) { /* sem storage */ } }
  };

  const st = {
    ex: '', shown: '', done: false, showH: false,
    ans: Number(store.get('ans', 0)) || 0,
    deg: store.get('deg', C.defaultDeg) !== false,
    sci: store.get('sci', false) === true,
    hist: Array.isArray(store.get('hist', [])) ? store.get('hist', []) : []
  };

  // Teclas de dois números: digite o primeiro, toque na tecla e digite o segundo (5 nPr 2, 3 ⁿ√ 27)
  const WORD = { ' mod ': 'mod', 'nPr(': 'nPr', 'nCr(': 'nCr', 'yroot(': 'yroot' };
  const ENDW = /(mod|nPr|nCr|yroot)$/;
  // Número → texto da expressão (sinal tipográfico e E), para continuar a conta a partir dele
  const toEx = v => String(parseFloat(v.toPrecision(15))).replace('e+', 'E').replace('e', 'E').replace(/-/g, '−');
  // −8 seguido de x², xʸ, !, nPr… vira (−8), senão o sinal ficaria de fora da potência
  const wrapNeg = k => { if (/^−[\d.E−]+$/.test(st.ex) && (WORD[k] || ['^', '^2', '!'].includes(k))) st.ex = '(' + st.ex + ')'; };

  const isOp = c => '+−×÷^'.includes(c);
  const last = () => st.ex.slice(-1);
  const calc = s => core.evaluate(s, { deg: st.deg, ans: st.ans });

  function renderHist() {
    const h = $('hist');
    h.hidden = !st.showH;
    h.replaceChildren();
    if (!st.showH) return;
    if (!st.hist.length) {
      const d = document.createElement('div');
      d.textContent = 'Sem histórico';
      h.append(d);
      return;
    }
    st.hist.forEach((x, i) => {
      const d = document.createElement('div');
      d.dataset.i = String(i);
      d.append(document.createTextNode(core.show(String(x.e))), document.createElement('br'));
      const b = document.createElement('b');
      b.textContent = '= ' + String(x.r);
      d.append(b);
      h.append(d);
    });
    h.scrollTop = h.scrollHeight;
  }

  function render() {
    $('expr').textContent = st.shown || core.show(st.ex);
    $('line').scrollLeft = $('line').scrollWidth;
    const pv = $('prev');
    pv.classList.remove('err');
    pv.textContent = '';
    if (st.ex && !st.done && /[+−×÷^!%(πe√∛]|Ans|mod|nPr|nCr|yroot/.test(st.ex)) {
      try { pv.textContent = core.fmt(calc(st.ex)); } catch (e) { /* conta incompleta */ }
    }
    $('ang').textContent = st.deg ? 'DEG' : 'RAD';
    $('oAngV').textContent = st.deg ? 'Graus' : 'Radianos';
    $('mStd').setAttribute('aria-checked', String(!st.sci));
    $('mSci').setAttribute('aria-checked', String(st.sci));
    $('sci').classList.toggle('on', st.sci);
    $('bSci').setAttribute('aria-expanded', String(st.sci));
    $('bUp').setAttribute('aria-expanded', String(st.showH));
    renderHist();
  }

  function press(k) {
    if (C.vibrateMs) { try { navigator.vibrate && navigator.vibrate(C.vibrateMs); } catch (e) { /* ignorado */ } }
    st.shown = '';
    if (k === 'ac') { st.ex = ''; st.done = false; return render(); }
    if (k === 'del') {
      if (st.done) { st.ex = ''; st.done = false; return render(); }
      const m = st.ex.match(/(a?(sin|cos|tan)h?\(|(log|abs|exp|ln|√|∛)\(|Ans|mod|nPr|nCr|yroot)$/);
      st.ex = m ? st.ex.slice(0, -m[0].length) : st.ex.slice(0, -1);
      return render();
    }
    if (k === '=') {
      if (!st.ex) return;
      try {
        const v = calc(st.ex);
        const r = core.fmt(v);
        st.ans = v;
        st.hist.push({ e: st.ex, r });
        st.hist = st.hist.slice(-C.historyLimit);
        store.set('hist', st.hist);
        store.set('ans', st.ans);
        st.ex = toEx(v);
        st.done = true;
        st.shown = r;
        render();
      } catch (e) {
        render();
        const pv = $('prev');
        pv.textContent = typeof e === 'string' ? e : 'erro';
        pv.classList.add('err');
      }
      return;
    }
    if (st.done) {
      if (!(isOp(k) || WORD[k] || k === '!' || k === '%' || k === '^2' || k === 'inv')) st.ex = '';
      st.done = false;
      wrapNeg(k);
    }
    if (WORD[k]) {
      if (!st.ex) { st.ex = toEx(st.ans); wrapNeg(k); }
      st.ex = st.ex.replace(ENDW, '');
      while (isOp(last()) && st.ex) st.ex = st.ex.slice(0, -1);
      if (st.ex && last() !== '(') st.ex += WORD[k];
      return render();
    }
    if (k === '10^(' && /[\d.]$/.test(st.ex)) k = '×10^('; // 5 e 10ˣ = 5×10^( (e não 510^)
    if (k === 'par') {
      const o = (st.ex.match(/\(/g) || []).length - (st.ex.match(/\)/g) || []).length;
      k = (o > 0 && /[\d)!%πe.]$/.test(st.ex)) ? ')' : '(';
    }
    if (k === 'neg') {
      if (!st.ex) { st.ex = '−'; return render(); }
      const m = st.ex.match(/(\d*\.?\d+(E−?\d+)?|\))$/);
      if (m) {
        const i = st.ex.length - m[0].length, ex = st.ex;
        st.ex = ex[i - 1] === '−' && (i === 1 || isOp(ex[i - 2]) || ex[i - 2] === '(' || ENDW.test(ex.slice(0, i - 1)))
          ? ex.slice(0, i - 1) + ex.slice(i)
          : ex.slice(0, i) + '−' + ex.slice(i);
      }
      return render();
    }
    if (k === 'inv') { st.ex = st.ex ? '1÷(' + st.ex + ')' : '1÷'; return render(); }
    if (k === 'ans') { st.ex += 'Ans'; return render(); }
    if (k === '.') {
      const seg = st.ex.split(/[^0-9.]/).pop();
      if (seg.includes('.')) return;
      st.ex += seg ? '.' : '0.';
      return render();
    }
    if (k === '00') {
      if (/\d$/.test(st.ex) && !/(^|[^0-9.])0$/.test(st.ex)) st.ex += '00';
      else if (!st.ex) st.ex = '0';
      return render();
    }
    if (k === 'E') { if (/\d$/.test(st.ex)) st.ex += 'E'; return render(); }
    if (isOp(k) || k === '^2') {
      if (!st.ex) {
        if (k === '−') { st.ex = '−'; return render(); }
        st.ex = toEx(st.ans);
        wrapNeg(k);
      }
      if (k !== '−') st.ex = st.ex.replace(ENDW, '');
      if (k !== '−' && isOp(last())) st.ex = st.ex.slice(0, -1);
      else if (k === '−' && last() === '−') return;
      st.ex += k;
      return render();
    }
    if (/^\d$/.test(k) && /(^|[^0-9.])0$/.test(st.ex)) st.ex = st.ex.slice(0, -1); // evita "05"
    st.ex += k;
    render();
  }

  function reuseHist(i) {
    const it = st.hist[i];
    if (!it) return;
    if (st.done) st.ex = '';
    st.done = false;
    st.shown = '';
    st.ex += /[E∞]/.test(it.r) ? '(' + it.e + ')' : it.r.replace(/\./g, '').replace(',', '.');
    render();
  }

  function closeMenus() {
    $('drawer').classList.remove('on');
    $('menu').classList.remove('on');
    document.querySelectorAll('.sheet').forEach(x => x.classList.remove('on'));
    $('scrim').classList.remove('on');
  }

  function setSci(v) { st.sci = v; store.set('sci', v); render(); }
  function toggleHist() { st.showH = !st.showH; render(); }
  function flipAngle() { st.deg = !st.deg; store.set('deg', st.deg); render(); }
  function clearHist() { st.hist = []; store.set('hist', st.hist); render(); }
  function copyResult() {
    const t = $('expr').textContent;
    try {
      navigator.clipboard.writeText(t).then(() => { $('prev').textContent = 'Copiado'; }, () => {});
    } catch (e) { /* sem clipboard */ }
  }

  root.CalcUI = Object.freeze({ st, render, press, reuseHist, closeMenus, setSci, toggleHist, flipAngle, clearHist, copyResult });
})(self);
