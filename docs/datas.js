/*
 * CalcDirect — tela do Cálculo de data (liga o formulário ao motor dates.js).
 * Nada é guardado: as datas começam sempre em hoje. Textos com textContent.
 */
(function (root) {
  'use strict';
  const D = root.CalcDates;
  const $ = id => document.getElementById(id);
  const n = v => v.toLocaleString('pt-BR');

  // "Hoje" no fuso do aparelho (toISOString usaria UTC e erraria à noite)
  function today() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  const br = iso => iso.split('-').reverse().join('/');
  let sign = 1;

  function calcDiff() {
    const out = $('dOut'), sub = $('dSub'), list = $('dHolList');
    list.replaceChildren();
    let r;
    try { r = D.diff($('dFrom').value, $('dTo').value, $('dHol').checked); } catch (e) {
      out.textContent = 'Escolha as duas datas.'; out.classList.add('err');
      sub.textContent = ''; $('dUteis').textContent = ''; $('dUteisTxt').textContent = ''; return;
    }
    out.classList.remove('err');
    out.textContent = r.total === 0 ? 'Mesmo dia' : D.ymdText(r);
    const partes = [D.plural(r.total, 'dia', 'dias')];
    if (r.total >= 7) partes.push(`${D.plural(r.semanas, 'semana', 'semanas')}${r.restoSemanas ? ' e ' + D.plural(r.restoSemanas, 'dia', 'dias') : ''}`);
    if (r.total >= 1) partes.push(`${n(r.total * 24)} horas`);
    sub.textContent = partes.join(' · ') + (r.invertido ? ' (a data “De” é a mais recente)' : '');
    $('dUteis').textContent = D.plural(r.uteis, 'dia útil', 'dias úteis');
    $('dUteisTxt').textContent = $('dHol').checked
      ? (r.feriados.length ? `(já sem ${D.plural(r.feriados.length, 'feriado nacional', 'feriados nacionais')} em dia de semana)` : '(nenhum feriado nacional em dia de semana no período)')
      : '(segunda a sexta)';
    r.feriados.forEach(h => { const li = document.createElement('li'); li.textContent = `${br(h.data)} · ${h.nome}`; list.append(li); });
  }

  function calcAdd() {
    const out = $('aOut'), sub = $('aSub');
    try {
      const iso = D.add($('dBase').value, sign, $('dY').value, $('dM').value, $('dD').value);
      out.classList.remove('err');
      out.textContent = br(iso);
      const longo = D.longDate(iso);
      sub.textContent = longo.charAt(0).toUpperCase() + longo.slice(1);
    } catch (e) {
      out.textContent = typeof e === 'string' ? e.charAt(0).toUpperCase() + e.slice(1) + '.' : 'Confira os valores.';
      out.classList.add('err'); sub.textContent = '';
    }
  }

  function mode() {
    const add = $('dMode').value === 'add';
    $('dDiff').hidden = add; $('dAdd').hidden = !add;
    add ? calcAdd() : calcDiff();
  }

  $('dFrom').value = today(); $('dTo').value = today(); $('dBase').value = today();
  $('dMode').addEventListener('change', mode);
  ['dFrom', 'dTo', 'dHol'].forEach(id => $(id).addEventListener('input', calcDiff));
  $('dHol').addEventListener('change', calcDiff);
  ['dBase', 'dY', 'dM', 'dD'].forEach(id => $(id).addEventListener('input', calcAdd));
  $('dTodayFrom').addEventListener('click', () => { $('dFrom').value = today(); calcDiff(); });
  $('dTodayTo').addEventListener('click', () => { $('dTo').value = today(); calcDiff(); });
  $('dSwap').addEventListener('click', () => { const a = $('dFrom').value; $('dFrom').value = $('dTo').value; $('dTo').value = a; calcDiff(); });
  document.querySelectorAll('[data-sign]').forEach(b => b.addEventListener('click', () => {
    sign = +b.dataset.sign;
    document.querySelectorAll('[data-sign]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
    calcAdd();
  }));
  document.querySelectorAll('[data-quick]').forEach(b => b.addEventListener('click', () => {
    $('dY').value = '0'; $('dM').value = '0'; $('dD').value = b.dataset.quick; calcAdd();
  }));
  $('dCopy').addEventListener('click', () => {
    const add = $('dMode').value === 'add';
    const t = add ? `${$('aOut').textContent} (${$('aSub').textContent})` : `${$('dOut').textContent} · ${$('dSub').textContent} · ${$('dUteis').textContent}`;
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => {
      $('dCopy').textContent = 'Copiado!';
      setTimeout(() => { $('dCopy').textContent = 'Copiar resultado'; }, 1500);
    }).catch(() => {});
  });

  mode();
})(self);
