/*
 * CalcDirect — painel de escolha para listas longas (unidades e moedas).
 * No celular, a lista nativa do <select> ocupa a tela quase toda e não tem botão de fechar.
 * Este painel abre por cima da página e fecha no ✕, tocando fora, no Voltar do Android ou com Esc.
 * O <select> continua na página guardando o valor; em navegador sem <dialog>, a lista nativa segue valendo.
 * Textos só com textContent e nenhum evento inline, por causa da CSP.
 */
(function (root) {
  'use strict';
  const doc = root.document;
  if (!root.HTMLDialogElement) return;

  const el = (tag, cls, txt) => {
    const e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  };
  // busca sem diferenciar acentos nem maiúsculas: "forca" acha "Força"
  const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const dlg = el('dialog', 'pick');
  const title = el('h2');
  title.id = 'pickT';
  dlg.setAttribute('aria-labelledby', 'pickT');
  const x = el('button', 'pick-x', '✕');
  x.type = 'button';
  x.setAttribute('aria-label', 'Fechar');
  const head = el('div', 'pick-h');
  head.append(title, x);
  const search = el('input', 'pick-s');
  search.type = 'search';
  search.placeholder = 'Buscar';
  search.autocomplete = 'off';
  search.setAttribute('aria-label', 'Buscar na lista');
  const list = el('div', 'pick-l');
  const none = el('p', 'pick-n', 'Nada encontrado');
  dlg.append(head, search, none, list);
  doc.body.append(dlg);

  let sel = null, opener = null;

  function filter() {
    const q = norm(search.value.trim());
    let total = 0, grupo = null, noGrupo = 0;
    const fechaGrupo = () => { if (grupo) grupo.hidden = !noGrupo; };
    [...list.children].forEach(n => {
      if (n.classList.contains('pick-g')) { fechaGrupo(); grupo = n; noGrupo = 0; return; }
      n.hidden = !!q && !n.dataset.q.includes(q);
      if (!n.hidden) { total++; noGrupo++; }
    });
    fechaGrupo();
    none.hidden = total > 0;
  }

  function open(select, btn, nome) {
    sel = select;
    opener = btn;
    title.textContent = nome;
    list.replaceChildren();
    let grupo = null, atual = null;
    [...select.options].forEach(o => {
      const g = o.parentElement.tagName === 'OPTGROUP' ? o.parentElement : null;
      if (g !== grupo) { grupo = g; if (g) list.append(el('div', 'pick-g', g.label)); }
      const b = el('button', 'pick-o');
      b.type = 'button';
      b.dataset.v = o.value;
      b.dataset.q = norm((g ? g.label + ' ' : '') + o.textContent);
      const [sigla, ...resto] = o.textContent.split(' — ');
      b.append(el('b', null, sigla));
      if (resto.length) b.append(el('span', null, resto.join(' — ')));
      if (o.selected) { b.setAttribute('aria-current', 'true'); atual = b; }
      list.append(b);
    });
    search.value = '';
    search.hidden = select.options.length < 9;
    dlg.classList.toggle('tall', !search.hidden); // altura fixa: o painel não pula enquanto se busca
    filter();
    dlg.showModal();
    // o foco vai para o item atual (e não para a busca), para o teclado do celular não subir sozinho
    if (atual) { atual.scrollIntoView({ block: 'center' }); atual.focus({ preventScroll: true }); }
    root.history.pushState({ pick: true }, '');   // o Voltar do Android fecha o painel, sem sair da página
    fit();
  }

  const close = () => { if (dlg.open) dlg.close(); };

  // Com o teclado do celular aberto, o painel sobe e encolhe para a lista não ficar atrás dele
  function fit() {
    const vv = root.visualViewport;
    if (!vv || !dlg.open) return;
    const kb = Math.max(0, root.innerHeight - vv.height - vv.offsetTop);
    dlg.style.marginBottom = kb > 80 ? kb + 'px' : '';
    dlg.style.maxHeight = kb > 80 ? (vv.height - 12) + 'px' : '';
  }
  if (root.visualViewport) root.visualViewport.addEventListener('resize', fit);

  dlg.addEventListener('close', () => {
    dlg.style.marginBottom = dlg.style.maxHeight = '';
    if (root.history.state && root.history.state.pick) root.history.back();
    if (opener) opener.focus({ preventScroll: true });
  });
  root.addEventListener('popstate', close);
  x.addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); }); // toque fora do painel
  search.addEventListener('input', filter);
  search.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const first = [...list.querySelectorAll('.pick-o')].find(b => !b.hidden);
    if (first) first.click();
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('.pick-o');
    if (!b) return;
    const mudou = sel.value !== b.dataset.v;
    sel.value = b.dataset.v;
    close();
    if (mudou) sel.dispatchEvent(new Event('change', { bubbles: true }));
  });
  dlg.addEventListener('keydown', e => e.stopPropagation()); // a Moeda usa o teclado físico para digitar o valor
  list.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const vis = [...list.querySelectorAll('.pick-o')].filter(b => !b.hidden);
    const n = vis[vis.indexOf(doc.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)];
    if (n) n.focus();
  });

  // Um botão transparente por cima do <select> abre o painel; o valor continua sendo desenhado pelo <select>
  doc.querySelectorAll('select[data-pick]').forEach(s => {
    const wrap = el('span', 'pick-w');
    s.before(wrap);
    const b = el('button', 'pick-b');
    b.type = 'button';
    b.setAttribute('aria-haspopup', 'dialog');
    const nomeia = () => { const o = s.selectedOptions[0]; b.setAttribute('aria-label', `${s.dataset.pick}: ${o ? o.textContent : ''}`); };
    nomeia();
    b.addEventListener('focus', nomeia);
    b.addEventListener('click', () => open(s, b, s.dataset.pick));
    s.tabIndex = -1;
    s.setAttribute('aria-hidden', 'true');
    wrap.append(s, b);
  });
})(self);
