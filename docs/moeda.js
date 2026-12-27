/*
 * CalcDirect — tela de Moeda (liga o visor e o teclado aos motores money.js e core.js).
 * As cotações vêm de rates.json, no PRÓPRIO site (connect-src 'self'): o aparelho não
 * fala com o serviço de cotações. Sem internet, o service worker entrega a última cópia.
 * Guarda só o par de moedas escolhido (localStorage, calc.moeda). Textos com textContent.
 */
(function (root) {
  'use strict';
  const M = root.CalcMoney;
  const C = root.CalcCore;
  const $ = id => document.getElementById(id);
  const KEY = 'calc.moeda';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
  const st = { data: null, from: saved.from || 'USD', to: saved.to || 'BRL', input: '1', done: false, side: 'from' };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ from: st.from, to: st.to })); } catch (e) { /* sem storage */ } };

  function fillSelect(sel, chosen) {
    const { top, rest } = M.list(st.data.taxas);
    sel.replaceChildren();
    const add = (group, codes) => {
      const g = document.createElement('optgroup');
      g.label = group;
      codes.forEach(c => {
        const o = document.createElement('option');
        o.value = c;
        o.textContent = `${M.nameOf(c)} (${c})`;
        if (c === chosen) o.selected = true;
        g.append(o);
      });
      sel.append(g);
    };
    add('Mais usadas', top);
    if (rest.length) add('Todas as moedas', rest);
  }

  function render() {
    if (!st.data) return;
    const T = st.data.taxas;
    if (!(st.from in T)) st.from = 'USD';
    if (!(st.to in T)) st.to = 'BRL';
    const conta = M.hasOp(st.input);
    let typed = null, aviso = '';
    try { typed = M.total(st.input, C.evaluate); } catch (e) { aviso = String(e); }
    const other = typed === null ? '—' : M.amount(st.side === 'from' ? M.convert(typed, st.from, st.to, T) : M.convert(typed, st.to, st.from, T));
    for (const side of ['from', 'to']) {
      const id = side === 'from' ? 'mFrom' : 'mTo', on = st.side === side;
      $(id + 'Val').textContent = on ? M.showInput(st.input) : other;
      $(id + 'Box').classList.toggle('calc', on && conta);
      $(id + 'Tot').textContent = on && conta ? (aviso || '= ' + M.amount(typed)) : '';
      $(id + 'Val').scrollLeft = on && conta ? $(id + 'Val').scrollWidth : 0; // mostra o fim da conta
    }
    $('mFromSym').textContent = M.symbolOf(st.from);
    $('mToSym').textContent = M.symbolOf(st.to);
    $('mFromBox').setAttribute('aria-pressed', String(st.side === 'from'));
    $('mToBox').setAttribute('aria-pressed', String(st.side === 'to'));
    $('mRate').textContent = `1 ${st.from} = ${M.rate(M.convert(1, st.from, st.to, T))} ${st.to}`;
    const og = M.origem(st.data, st.from, st.to);
    const d = new Date(og.atualizado);
    const quando = isNaN(d) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    $('mUpd').textContent = `Atualizado ${quando}` + (og.bancoCentral ? ' · Banco Central' : '') + (st.data.parcial ? ' · lista reduzida até a próxima atualização' : '') + (st.offline ? ' · sem internet: última cotação baixada' : '');
  }

  async function load(force) {
    $('mRefresh').disabled = true;
    $('mRefresh').textContent = 'Atualizando…';
    try {
      const res = await fetch('rates.json' + (force ? '?r=' + Date.now() : ''), { cache: force ? 'no-store' : 'default' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      st.data = M.validate(await res.json());
      st.offline = false;
    } catch (e) {
      if (!st.data) {
        $('mRate').textContent = 'Não foi possível carregar as cotações. Abra com internet uma vez para guardar a cópia offline.';
        $('mUpd').textContent = '';
      } else st.offline = true;
    }
    $('mRefresh').disabled = false;
    $('mRefresh').textContent = 'Atualizar taxas';
    if (st.data) { fillSelect($('mFrom'), st.from); fillSelect($('mTo'), st.to); render(); }
  }

  function press(k) {
    if (k === '=') {
      if (!M.hasOp(st.input)) return;
      try { st.input = M.toInput(M.total(st.input, C.evaluate)); } catch (e) { return; } // o aviso já está no visor
      st.done = true;
    } else {
      // depois do "=", um número começa outra conta; uma operação continua do resultado
      const base = st.done && /^(\d+|,)$/.test(k) ? '0' : st.input;
      st.input = M.key(base, k);
      st.done = false;
    }
    render();
  }

  $('mPad').addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    press(b.dataset.k);
    if (e.detail) b.blur(); // clique de mouse ou toque: o Enter seguinte vale "=", não repete a tecla
  });
  const pick = side => {
    if (st.side === side) return;
    // o valor que estava calculado vira o ponto de partida do lado escolhido
    const shown = (side === 'from' ? $('mFromVal') : $('mToVal')).textContent;
    st.side = side;
    st.input = /\d/.test(shown) ? shown.replace(/\./g, '').replace('-', '−') : '0'; // sem separador de milhar; "—" (conta inválida) vira 0
    st.done = false;
    render();
  };
  $('mFromBox').addEventListener('click', () => pick('from'));
  $('mToBox').addEventListener('click', () => pick('to'));
  // Escolher em um campo a moeda que já está no outro inverte as duas
  $('mFrom').addEventListener('change', e => {
    if (e.target.value === st.to) { st.to = st.from; $('mTo').value = st.to; }
    st.from = e.target.value; save(); render();
  });
  $('mTo').addEventListener('change', e => {
    if (e.target.value === st.from) { st.from = st.to; $('mFrom').value = st.from; }
    st.to = e.target.value; save(); render();
  });
  $('mSwap').addEventListener('click', () => {
    [st.from, st.to] = [st.to, st.from];
    st.side = st.side === 'from' ? 'to' : 'from';
    $('mFrom').value = st.from; $('mTo').value = st.to;
    save(); render();
  });
  $('mRefresh').addEventListener('click', () => load(true));
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' && e.target.closest('button, a')) return; // Enter aciona o botão em foco
    const op = { '+': '+', '-': '−', '*': '×', x: '×', X: '×', '/': '÷', '=': '=', Enter: '=' }[e.key];
    const k = op || (/^\d$/.test(e.key) ? e.key : (e.key === ',' || e.key === '.') ? ',' : e.key === 'Backspace' ? 'del' : (e.key === 'Escape' || e.key === 'Delete') ? 'ce' : null);
    if (k) { e.preventDefault(); press(k); }
  });

  load(false);
})(self);
