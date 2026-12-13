/*
 * CalcDirect — garante que a página e o estilo são da mesma versão.
 *
 * Carregado no <head>, logo depois do style.css (o navegador só roda este script
 * quando o CSS já está aplicado). Se um cache antigo (do service worker ou do
 * navegador) entregar um style.css de outra versão, a página apareceria
 * desordenada até um CTRL+F5 ou "puxar para atualizar". Aqui:
 *   1. a página fica invisível por um instante (sem mostrar a tela desordenada);
 *   2. o cache antigo do app é apagado e o service worker é atualizado;
 *   3. o style.css é pedido de novo por um endereço inédito (nenhum cache o tem)
 *      e, quando chega, substitui o antigo. Sem recarregar a página.
 * Só tenta uma vez por aba (sessionStorage), para nunca entrar em laço.
 */
(function (root) {
  'use strict';
  const V = '1.4.0'; // igual a --cd-ver no style.css e a version no config.js (conferido no CI)
  const doc = root.document;
  const cssVer = () => getComputedStyle(doc.documentElement).getPropertyValue('--cd-ver').replace(/["'\s]/g, '');
  try {
    if (cssVer() === V) return;
    const KEY = 'calc.fresh';
    if (root.sessionStorage.getItem(KEY) === V) return; // já tentou nesta aba
    root.sessionStorage.setItem(KEY, V);

    const link = doc.querySelector('link[rel="stylesheet"][href*="style.css"]');
    if (!link) return;
    const html = doc.documentElement;
    html.style.visibility = 'hidden';
    const show = () => { html.style.visibility = ''; };
    setTimeout(show, 3000); // rede lenta ou offline: mostra o que tiver

    const jobs = [];
    if (root.caches && root.caches.keys) {
      jobs.push(root.caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('calc-')).map(k => root.caches.delete(k)))));
    }
    if (root.navigator.serviceWorker && root.navigator.serviceWorker.getRegistration) {
      jobs.push(root.navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}));
    }
    const swap = () => {
      const fresh = link.cloneNode();
      fresh.href = link.href + (link.href.includes('?') ? '&' : '?') + 'r=' + Date.now();
      fresh.addEventListener('load', () => { link.remove(); show(); });
      fresh.addEventListener('error', () => { fresh.remove(); show(); });
      link.after(fresh);
    };
    Promise.all(jobs).then(swap, swap);
  } catch (e) { /* sem storage ou sem suporte: segue com o que carregou */ }
})(self);
