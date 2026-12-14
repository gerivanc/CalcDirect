#!/usr/bin/env python3
"""Gera docs/theme.js e o bloco de temas do docs/style.css a partir de uma única lista."""
import json, re, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else "."

# id, nome, cor de destaque (g), destaque escuro (gd), texto sobre o destaque (on), destaque p/ texto em tecla clara (gt)
LIGHT = [
    ("verde",      "Verde clássico", "#3a8e3f", "#2f7834", "#fff", None),
    ("esmeralda",  "Esmeralda",      "#0f9d58", "#0b7a44", "#fff", None),
    ("menta",      "Menta",          "#26a69a", "#1d8178", "#fff", "#1d8178"),
    ("oliva",      "Oliva",          "#6b8e23", "#55711b", "#fff", None),
    ("azul",       "Azul",           "#1e6fd9", "#1857ad", "#fff", None),
    ("marinho",    "Azul-marinho",   "#1b2a8c", "#131e66", "#fff", None),
    ("ceu",        "Céu",            "#0288d1", "#0270ab", "#fff", None),
    ("petroleo",   "Petróleo",       "#00838f", "#006570", "#fff", None),
    ("roxo",       "Roxo",           "#6a1b9a", "#52147a", "#fff", None),
    ("violeta",    "Violeta",        "#7e57c2", "#6342a3", "#fff", None),
    ("lavanda",    "Lavanda",        "#9575cd", "#7a5cb5", "#fff", "#7a5cb5"),
    ("rosa",       "Rosa",           "#d81b60", "#ad154c", "#fff", None),
    ("chiclete",   "Chiclete",       "#ec407a", "#c9305f", "#fff", "#c9305f"),
    ("vermelho",   "Vermelho",       "#c62828", "#a11f1f", "#fff", None),
    ("coral",      "Coral",          "#f4511e", "#cc3f14", "#fff", "#cc3f14"),
    ("laranja",    "Laranja",        "#ef6c00", "#c45800", "#fff", "#c45800"),
    ("ambar",      "Âmbar",          "#ffb300", "#e09c00", "#1a1a1a", "#a86f00"),
    ("mostarda",   "Mostarda",       "#c9a227", "#a8861d", "#1a1a1a", "#8a6d0f"),
    ("terracota",  "Terracota",      "#b5563a", "#934530", "#fff", None),
    ("cafe",       "Café",           "#6d4c41", "#553a31", "#fff", None),
    ("grafite",    "Grafite",        "#424242", "#2e2e2e", "#fff", None),
    ("ardosia",    "Ardósia",        "#546e7a", "#415660", "#fff", None),
]
# id, nome, g, gd, on, bg, key, line, ink, dim, disp
DARK = [
    ("noite",      "Noite verde",    "#4caf50", "#3d9140", "#06140a", "#101a12", "#18261b", "#263a2a", "#e8f5e9", "#8fae93", "#142017"),
    ("meia-noite", "Meia-noite",     "#64b5f6", "#4a9ee6", "#08182b", "#0a1929", "#102a43", "#1c3d5a", "#e3f2fd", "#8aa4c2", "#0d2137"),
    ("matrix",     "Matrix",         "#00e676", "#00c364", "#001a0b", "#000000", "#0a0f0b", "#133d1e", "#b9f6ca", "#4caf50", "#050805"),
    ("cyber",      "Cyber neon",     "#e040fb", "#c22fdc", "#1a0021", "#120a1f", "#1d1030", "#34205a", "#f3e5f5", "#a68cc7", "#170d28"),
    ("escuro",     "Escuro laranja", "#ff9800", "#e08600", "#1a0f00", "#121212", "#1e1e1e", "#2c2c2c", "#eeeeee", "#9e9e9e", "#181818"),
]

themes = []
css = ["/* ===== TEMAS (gerado: não edite à mão; veja CONTRIBUTING.md) ===== */"]
for tid, nome, g, gd, on, gt in LIGHT:
    themes.append({"id": tid, "nome": nome, "cor": g, "escuro": False})
    rule = f'[data-theme="{tid}"]{{--g:{g};--gd:{gd};--on:{on}' + (f';--gt:{gt}' if gt else '') + '}'
    css.append(rule)
for tid, nome, g, gd, on, bg, key, line, ink, dim, disp in DARK:
    themes.append({"id": tid, "nome": nome, "cor": g, "escuro": True})
    css.append(f'[data-theme="{tid}"]{{color-scheme:dark;--g:{g};--gd:{gd};--gt:{g};--on:{on};--bg:{bg};--key:{key};--line:{line};'
               f'--ink:{ink};--dim:{dim};--disp:{disp};--surf:{key};--press:{line};--soft:color-mix(in srgb,{g} 18%,{key});--err:#ff8a80}}')
for t in themes:
    if t["escuro"]:
        d = next(x for x in DARK if x[0] == t["id"])
        css.append(f'.sw-{t["id"]}{{background:linear-gradient(135deg,{t["cor"]} 50%,{d[5]} 50%)}}')
    else:
        css.append(f'.sw-{t["id"]}{{background:{t["cor"]}}}')
css.append("/* ===== FIM DOS TEMAS ===== */")

style_path = f"{ROOT}/docs/style.css"
style = open(style_path, encoding="utf-8").read()
block = "\n".join(css)
if "/* ===== TEMAS" in style:
    style = re.sub(r"/\* ===== TEMAS.*?FIM DOS TEMAS ===== \*/", lambda m: block, style, flags=re.S)
else:
    style = style.rstrip() + "\n" + block + "\n"
open(style_path, "w", encoding="utf-8").write(style)

js = f"""/*
 * CalcDirect — temas de cores ({len(themes)} temas).
 * Carregado no <head> para aplicar o tema salvo antes de a página aparecer (sem "piscar").
 * Gerado junto com o bloco de temas do style.css: a lista e o CSS precisam bater (o CI confere).
 */
(function (root) {{
  'use strict';
  var KEY = 'calc.theme';
  var DEFAULT = 'menta'; // cor ao abrir pela primeira vez (quem já escolheu um tema mantém a escolha)
  var THEMES = {json.dumps(themes, ensure_ascii=False, indent=2).replace(chr(10), chr(10) + '  ')};

  function find(id) {{
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return id === DEFAULT ? THEMES[0] : find(DEFAULT);
  }}
  function saved() {{
    try {{ return JSON.parse(localStorage.getItem(KEY)); }} catch (e) {{ return null; }}
  }}
  function apply(id) {{
    var t = find(id);
    document.documentElement.setAttribute('data-theme', t.id);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t.cor);
    return t;
  }}
  function set(id) {{
    var t = apply(id);
    try {{ localStorage.setItem(KEY, JSON.stringify(t.id)); }} catch (e) {{ /* sem storage */ }}
    return t;
  }}
  function current() {{ return find(document.documentElement.getAttribute('data-theme')); }}

  // Captura antecipada do convite de instalação do navegador: o evento pode chegar
  // antes do app.js (fim da página). O app.js lê root.__calcBIP e o aviso "calc:installable".
  root.addEventListener('beforeinstallprompt', function (e) {{
    e.preventDefault();
    root.__calcBIP = e;
    root.dispatchEvent(new Event('calc:installable'));
  }});

  root.CalcThemes = Object.freeze({{ padrao: DEFAULT, list: Object.freeze(THEMES.map(Object.freeze)), apply: apply, set: set, current: current }});
  apply(saved());
}})(self);
"""
open(f"{ROOT}/docs/theme.js", "w", encoding="utf-8").write(js)
print(len(themes), "temas gerados")
