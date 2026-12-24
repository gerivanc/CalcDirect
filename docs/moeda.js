/*
 * CalcDirect — tela de Moeda (liga o visor e o teclado ao motor money.js).
 * As cotações vêm de rates.json, no PRÓPRIO site (connect-src 'self'): o aparelho não
 * fala com o serviço de cotações. Sem internet, o service worker entrega a última cópia.
 * Guarda só o par de moedas escolhido (localStorage, calc.moeda). Textos com textContent.
 */
(function (root) {
  'use strict';
  const M = root.CalcMoney;
  const $ = id => document.getElementById(id);
  const KEY = 'calc.moeda';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
  const st = { data: null, from: saved.from || 'USD', to: saved.to || 'BRL', input: '1', side: 'from' };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ from: st.from, to: st.to })); } catch (e) { /* sem storage */ } };

  const parse = s => Number(String(s || '0').replace(/\./g, '').replace(',', '.')) || 0;
  const show = s => {
    const [i, d] = String(s || '0').split(',');
    const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return d !== undefined ? int + ',' + d : int;
  };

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
    const typed = parse(st.input);
    const other = st.side === 'from' ? M.convert(typed, st.from, st.to, T) : M.convert(typed, st.to, st.from, T);
    $('mFromVal').textContent = st.side === 'from' ? show(st.input) : M.amount(other);
    $('mToVal').textContent = st.side === 'to' ? show(st.input) : M.amount(other);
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
    let s = st.input;
    if (k === 'ce') s = '0';
    else if (k === 'del') s = s.length > 1 ? s.slice(0, -1) : '0';
    else if (k === ',') { if (!s.includes(',')) s += ','; }
    else if (/^\d+$/.test(k)) {
      const [, dec] = s.split(',');
      if (dec !== undefined && dec.length + k.length > 4) return;   // até 4 casas decimais
      if (s.replace(/\D/g, '').length + k.length > 15) return;     // até 15 algarismos
      s = s === '0' ? (k === '00' ? '0' : k) : s + k;
    }
    st.input = s;
    render();
  }

  $('mPad').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
  const pick = side => {
    if (st.side === side) return;
    // o valor que estava calculado vira o ponto de partida do lado escolhido
    const shown = (side === 'from' ? $('mFromVal') : $('mToVal')).textContent;
    st.side = side;
    st.input = shown.replace(/\./g, '') || '0'; // tira o separador de milhar; fica só a vírgula
    render();
  };
  $('mFromBox').addEventListener('click', () => pick('from'));
  $('mToBox').addEventListener('click', () => pick('to'));
  $('mFrom').addEventListener('change', e => { st.from = e.target.value; save(); render(); });
  $('mTo').addEventListener('change', e => { st.to = e.target.value; save(); render(); });
  $('mSwap').addEventListener('click', () => {
    [st.from, st.to] = [st.to, st.from];
    st.side = st.side === 'from' ? 'to' : 'from';
    $('mFrom').value = st.from; $('mTo').value = st.to;
    save(); render();
  });
  $('mRefresh').addEventListener('click', () => load(true));
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = /^\d$/.test(e.key) ? e.key : (e.key === ',' || e.key === '.') ? ',' : e.key === 'Backspace' ? 'del' : (e.key === 'Escape' || e.key === 'Delete') ? 'ce' : null;
    if (k) { e.preventDefault(); press(k); }
  });

  load(false);
})(self);
