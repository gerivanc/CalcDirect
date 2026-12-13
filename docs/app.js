/*
 * CalcDirect — inicialização: eventos, teclado físico e service worker.
 * Todos os eventos são ligados aqui (nenhum onclick inline, por causa da CSP).
 */
(function (root) {
  'use strict';
  const ui = root.CalcUI;
  const TH = root.CalcThemes;
  const C = root.CalcConfig;
  const $ = id => document.getElementById(id);
  const open = id => { $(id).classList.add('on'); $('scrim').classList.add('on'); };

  document.addEventListener('click', e => {
    const k = e.target.closest('[data-k]');
    if (k) return ui.press(k.dataset.k);
    const h = e.target.closest('#hist [data-i]');
    if (h) ui.reuseHist(Number(h.dataset.i));
  });

  $('bSci').addEventListener('click', () => ui.setSci(!ui.st.sci));
  $('bUp').addEventListener('click', ui.toggleHist);
  $('bHist').addEventListener('click', ui.toggleHist);
  $('bMenu').addEventListener('click', () => open('drawer'));
  $('bMore').addEventListener('click', () => open('menu'));
  $('scrim').addEventListener('click', ui.closeMenus);
  $('mStd').addEventListener('click', () => { ui.closeMenus(); ui.setSci(false); });
  $('mSci').addEventListener('click', () => { ui.closeMenus(); ui.setSci(true); });
  $('ang').addEventListener('click', ui.flipAngle);
  $('oAng').addEventListener('click', () => { ui.closeMenus(); ui.flipAngle(); });
  $('oClr').addEventListener('click', () => { ui.closeMenus(); ui.clearHist(); });
  $('oCopy').addEventListener('click', () => { ui.closeMenus(); ui.copyResult(); });

  // Temas de cores: botões montados a partir da lista do theme.js (texto via textContent)
  function paintThemes() {
    const cur = TH.current();
    document.querySelectorAll('.th').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tid === cur.id)));
    $('oTemaV').textContent = cur.nome;
    $('dTemaV').textContent = cur.nome;
  }
  function buildThemes() {
    $('thLight').replaceChildren();
    $('thDark').replaceChildren();
    TH.list.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'th';
      b.dataset.tid = t.id;
      const sw = document.createElement('span');
      sw.className = 'sw sw-' + t.id;
      const label = document.createElement('span');
      label.textContent = t.nome;
      b.append(sw, label);
      $(t.escuro ? 'thDark' : 'thLight').append(b);
    });
    paintThemes();
  }
  function openThemes() {
    ui.closeMenus();
    open('sheet');
    const cur = document.querySelector('.th[aria-pressed="true"]');
    if (cur) cur.focus({ preventScroll: true });
  }
  $('oTema').addEventListener('click', openThemes);
  $('dTema').addEventListener('click', openThemes);
  $('sheet').addEventListener('click', e => {
    const b = e.target.closest('.th');
    if (!b) return;
    TH.set(b.dataset.tid);
    paintThemes();
  });
  buildThemes();
  $('ver').textContent = 'CalcDirect v' + C.version + ' · offline · sem anúncios';

  // Teclado físico (notebook / teclado Bluetooth)
  const KEY = { '*': '×', x: '×', '/': '÷', '-': '−', ',': '.', Enter: '=', '=': '=', Backspace: 'del', Escape: 'ac', Delete: 'ac', p: 'π' };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('scrim').classList.contains('on')) { ui.closeMenus(); return; }
    if ($('scrim').classList.contains('on')) return; // menu aberto: não digita na conta
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = KEY[e.key] || e.key;
    if (/^[0-9.+×÷−^()!%π]$/.test(k) || ['=', 'del', 'ac'].includes(k)) {
      e.preventDefault();
      ui.press(k);
    }
  });

  // Convite para instalar o app (PWA)
  // Chrome/Edge/Samsung: guarda o evento beforeinstallprompt e abre a janela nativa no botão "Instalar".
  // iPhone/iPad: o Safari não tem esse evento, então mostramos o passo a passo do "Adicionar à Tela de Início".
  const INST_KEY = 'calc.installDismissed';
  const WAIT_DAYS = 7;
  let deferred = null;
  const standalone = () => root.matchMedia('(display-mode: standalone)').matches ||
    root.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const dismissedRecently = () => {
    try { const t = Number(JSON.parse(localStorage.getItem(INST_KEY))); return t > 0 && Date.now() - t < WAIT_DAYS * 864e5; }
    catch (e) { return false; }
  };
  const remember = () => { try { localStorage.setItem(INST_KEY, JSON.stringify(Date.now())); } catch (e) { /* sem storage */ } };
  function offerInstall(showBanner) {
    if (standalone()) return;
    $('dInst').hidden = false;
    $('oInst').hidden = false;
    if (showBanner && !dismissedRecently()) setTimeout(() => { if (!standalone()) $('inst').hidden = false; }, 2500);
  }
  function hideInstall() {
    $('inst').hidden = true;
    $('dInst').hidden = true;
    $('oInst').hidden = true;
  }
  async function install() {
    $('inst').hidden = true;
    ui.closeMenus();
    if (deferred) {
      const ev = deferred;
      deferred = null;
      try {
        ev.prompt();
        const choice = await ev.userChoice;
        if (choice && choice.outcome === 'accepted') hideInstall(); else remember();
      } catch (e) { remember(); }
    } else if (ios) {
      open('iosSheet');
    }
  }
  root.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();          // segura o aviso automático do navegador; o convite é nosso
    deferred = e;
    offerInstall(true);
  });
  root.addEventListener('appinstalled', () => { deferred = null; hideInstall(); });
  $('instGo').addEventListener('click', install);
  $('dInst').addEventListener('click', install);
  $('oInst').addEventListener('click', install);
  $('instNo').addEventListener('click', () => { $('inst').hidden = true; remember(); });
  $('iosOk').addEventListener('click', ui.closeMenus);
  if (ios) offerInstall(true);

  // PWA: só registra em HTTPS (GitHub Pages). Em visualizadores sandbox é ignorado.
  if ('serviceWorker' in navigator && root.location.protocol === 'https:') {
    root.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* sem suporte */ });
    });
  }

  ui.render();
})(self);
