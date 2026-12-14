// Confere se cada tema do docs/theme.js tem regra no docs/style.css (e vice-versa). Sem dependências.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const docs = path.join(__dirname, '..', 'docs');
const js = fs.readFileSync(path.join(docs, 'theme.js'), 'utf8');
const css = fs.readFileSync(path.join(docs, 'style.css'), 'utf8');

const ids = [...js.matchAll(/"id": "([a-z-]+)"/g)].map(m => m[1]);
const cssIds = [...css.matchAll(/\[data-theme="([a-z-]+)"\]/g)].map(m => m[1]);
let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) fail++; };

ok(ids.length >= 20, `${ids.length} temas (mínimo 20)`);
ok(new Set(ids).size === ids.length, 'ids de tema sem repetição');
for (const id of ids) {
  ok(cssIds.includes(id) && css.includes(`.sw-${id}{`), `tema "${id}" tem cores e amostra no CSS`);
}
for (const id of cssIds) ok(ids.includes(id), `regra CSS "${id}" existe na lista do theme.js`);
for (const m of js.matchAll(/"cor": "([^"]+)"/g)) ok(/^#[0-9a-f]{6}$/.test(m[1]), `cor ${m[1]} no formato #rrggbb`);

// Tema padrão (primeira abertura): Menta, e o :root do CSS já nasce com as cores dele
const def = (js.match(/var DEFAULT = '([a-z-]+)'/) || [])[1];
ok(def === 'menta', `tema padrão é "${def}" (esperado menta)`);
const mentaRule = (css.match(/\[data-theme="menta"\]\{([^}]*)\}/) || [])[1] || '';
const mentaG = (mentaRule.match(/--g:(#[0-9a-f]{6})/) || [])[1];
ok(!!mentaG && new RegExp(':root\\{color-scheme:light;--g:' + mentaG).test(css), `:root do CSS começa com a cor do Menta (${mentaG})`);

if (fail) { console.error(`\n${fail} verificação(ões) falharam`); process.exit(1); }
console.log('\nTemas ok.');
