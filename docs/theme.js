/*
 * CalcDirect — temas de cores (27 temas).
 * Carregado no <head> para aplicar o tema salvo antes de a página aparecer (sem "piscar").
 * Gerado junto com o bloco de temas do style.css: a lista e o CSS precisam bater (o CI confere).
 */
(function (root) {
  'use strict';
  var KEY = 'calc.theme';
  var DEFAULT = 'menta'; // cor ao abrir pela primeira vez (quem já escolheu um tema mantém a escolha)
  var THEMES = [
    {
      "id": "verde",
      "nome": "Verde clássico",
      "cor": "#3a8e3f",
      "escuro": false
    },
    {
      "id": "esmeralda",
      "nome": "Esmeralda",
      "cor": "#0f9d58",
      "escuro": false
    },
    {
      "id": "menta",
      "nome": "Menta",
      "cor": "#26a69a",
      "escuro": false
    },
    {
      "id": "oliva",
      "nome": "Oliva",
      "cor": "#6b8e23",
      "escuro": false
    },
    {
      "id": "azul",
      "nome": "Azul",
      "cor": "#1e6fd9",
      "escuro": false
    },
    {
      "id": "marinho",
      "nome": "Azul-marinho",
      "cor": "#1b2a8c",
      "escuro": false
    },
    {
      "id": "ceu",
      "nome": "Céu",
      "cor": "#0288d1",
      "escuro": false
    },
    {
      "id": "petroleo",
      "nome": "Petróleo",
      "cor": "#00838f",
      "escuro": false
    },
    {
      "id": "roxo",
      "nome": "Roxo",
      "cor": "#6a1b9a",
      "escuro": false
    },
    {
      "id": "violeta",
      "nome": "Violeta",
      "cor": "#7e57c2",
      "escuro": false
    },
    {
      "id": "lavanda",
      "nome": "Lavanda",
      "cor": "#9575cd",
      "escuro": false
    },
    {
      "id": "rosa",
      "nome": "Rosa",
      "cor": "#d81b60",
      "escuro": false
    },
    {
      "id": "chiclete",
      "nome": "Chiclete",
      "cor": "#ec407a",
      "escuro": false
    },
    {
      "id": "vermelho",
      "nome": "Vermelho",
      "cor": "#c62828",
      "escuro": false
    },
    {
      "id": "coral",
      "nome": "Coral",
      "cor": "#f4511e",
      "escuro": false
    },
    {
      "id": "laranja",
      "nome": "Laranja",
      "cor": "#ef6c00",
      "escuro": false
    },
    {
      "id": "ambar",
      "nome": "Âmbar",
      "cor": "#ffb300",
      "escuro": false
    },
    {
      "id": "mostarda",
      "nome": "Mostarda",
      "cor": "#c9a227",
      "escuro": false
    },
    {
      "id": "terracota",
      "nome": "Terracota",
      "cor": "#b5563a",
      "escuro": false
    },
    {
      "id": "cafe",
      "nome": "Café",
      "cor": "#6d4c41",
      "escuro": false
    },
    {
      "id": "grafite",
      "nome": "Grafite",
      "cor": "#424242",
      "escuro": false
    },
    {
      "id": "ardosia",
      "nome": "Ardósia",
      "cor": "#546e7a",
      "escuro": false
    },
    {
      "id": "noite",
      "nome": "Noite verde",
      "cor": "#4caf50",
      "escuro": true
    },
    {
      "id": "meia-noite",
      "nome": "Meia-noite",
      "cor": "#64b5f6",
      "escuro": true
    },
    {
      "id": "matrix",
      "nome": "Matrix",
      "cor": "#00e676",
      "escuro": true
    },
    {
      "id": "cyber",
      "nome": "Cyber neon",
      "cor": "#e040fb",
      "escuro": true
    },
    {
      "id": "escuro",
      "nome": "Escuro laranja",
      "cor": "#ff9800",
      "escuro": true
    }
  ];

  function find(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return id === DEFAULT ? THEMES[0] : find(DEFAULT);
  }
  function saved() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function apply(id) {
    var t = find(id);
    document.documentElement.setAttribute('data-theme', t.id);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t.cor);
    return t;
  }
  function set(id) {
    var t = apply(id);
    try { localStorage.setItem(KEY, JSON.stringify(t.id)); } catch (e) { /* sem storage */ }
    return t;
  }
  function current() { return find(document.documentElement.getAttribute('data-theme')); }

  // Captura antecipada do convite de instalação do navegador: o evento pode chegar
  // antes do app.js (fim da página). O app.js lê root.__calcBIP e o aviso "calc:installable".
  root.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    root.__calcBIP = e;
    root.dispatchEvent(new Event('calc:installable'));
  });

  root.CalcThemes = Object.freeze({ padrao: DEFAULT, list: Object.freeze(THEMES.map(Object.freeze)), apply: apply, set: set, current: current });
  apply(saved());
})(self);
