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
    $('thNow').textContent = cur.nome;
  }
  // Todas as cores num card só (claras primeiro, escuras no fim), sem precisar rolar
  function buildThemes() {
    const grid = $('thAll');
    grid.replaceChildren();
    TH.list.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'th';
      b.dataset.tid = t.id;
      b.title = t.nome + (t.escuro ? ' (escuro)' : '');
      const sw = document.createElement('span');
      sw.className = 'sw sw-' + t.id;
      const label = document.createElement('span');
      label.className = 'thn';
      label.textContent = t.nome;
      b.append(sw, label);
      grid.append(b);
    });
    $('thCount').textContent = TH.list.length + ' cores';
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
  // 1. Chrome/Edge/Samsung disparam "beforeinstallprompt" (capturado cedo no theme.js) → botão abre a janela nativa.
  //    No Android esse evento só vem depois de ~30 s de uso e de um toque, e nunca vem se o app já está instalado.
  // 2. Por isso, no celular o convite aparece mesmo sem o evento: o botão mostra o passo a passo do navegador.
  // 3. iPhone/iPad: o Safari não tem instalação automática; o botão mostra o "Adicionar à Tela de Início".
  const INST_KEY = 'calc.installDismissed';
  const WAIT_DAYS = 7;
  const ua = navigator.userAgent;
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /android/i.test(ua);
  const mobile = ios || android;
  let installed = false;
  let bannerTimer = null;
  const deferred = () => root.__calcBIP || null;
  const standalone = () => root.matchMedia('(display-mode: standalone)').matches ||
    root.matchMedia('(display-mode: fullscreen)').matches ||
    root.matchMedia('(display-mode: minimal-ui)').matches || navigator.standalone === true;
  const dismissedRecently = () => {
    try { const t = Number(JSON.parse(localStorage.getItem(INST_KEY))); return t > 0 && Date.now() - t < WAIT_DAYS * 864e5; }
    catch (e) { return false; }
  };
  const remember = () => { try { localStorage.setItem(INST_KEY, JSON.stringify(Date.now())); } catch (e) { /* sem storage */ } };
  const blocked = () => installed || standalone();

  function offerInstall(delay) {
    if (blocked()) return;
    $('dInst').hidden = false;
    $('oInst').hidden = false;
    if (bannerTimer || dismissedRecently()) return;
    bannerTimer = setTimeout(() => { if (!blocked()) $('inst').hidden = false; }, delay);
  }
  function hideInstall() {
    clearTimeout(bannerTimer);
    $('inst').hidden = true;
    $('dInst').hidden = true;
    $('oInst').hidden = true;
  }
  async function install() {
    $('inst').hidden = true;
    ui.closeMenus();
    const ev = deferred();
    if (ev) {
      root.__calcBIP = null;               // o evento só pode ser usado uma vez
      try {
        ev.prompt();
        const choice = await ev.userChoice;
        if (choice && choice.outcome === 'accepted') hideInstall(); else remember();
      } catch (e) { remember(); }
      return;
    }
    // Sem o evento: passo a passo do navegador
    document.querySelectorAll('#manSheet [data-os]').forEach(el => {
      el.hidden = el.dataset.os !== (android ? 'android' : 'desktop');
    });
    open(ios ? 'iosSheet' : 'manSheet');
  }

  root.addEventListener('calc:installable', () => offerInstall(2500));
  root.addEventListener('appinstalled', () => { installed = true; root.__calcBIP = null; hideInstall(); });
  $('instGo').addEventListener('click', install);
  $('dInst').addEventListener('click', install);
  $('oInst').addEventListener('click', install);
  $('instNo').addEventListener('click', () => { $('inst').hidden = true; remember(); });
  $('iosOk').addEventListener('click', ui.closeMenus);
  $('manOk').addEventListener('click', ui.closeMenus);

  if (deferred()) offerInstall(2500);      // o evento chegou antes deste script
  else if (mobile) offerInstall(4000);     // celular: convida mesmo sem o evento
  // App já instalado neste Android? (manifest → related_applications)
  if (navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then(apps => {
      if (apps && apps.length) { installed = true; hideInstall(); }
    }).catch(() => { /* sem suporte */ });
  }

  // PWA: só registra em HTTPS (GitHub Pages). Em visualizadores sandbox é ignorado.
  if ('serviceWorker' in navigator && root.location.protocol === 'https:') {
    root.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* sem suporte */ });
    });
  }

  ui.render();
})(self);
