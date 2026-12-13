/*
 * Versão única: config.js, sw.js, fresh.js, style.css e os endereços ?v= das páginas
 * precisam bater. É isso que impede uma página nova de abrir com o estilo de outra versão.
 * Rode: node tests/version.test.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const D = path.join(__dirname, '..', 'docs');
const read = f => fs.readFileSync(path.join(D, f), 'utf8');

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '✔ ' : '✘ ') + msg); if (!cond) fails++; };

const V = (read('config.js').match(/version: '(\d+\.\d+\.\d+)'/) || [])[1];
ok(!!V, 'config.js tem version X.Y.Z (' + V + ')');
ok((read('sw.js').match(/const CACHE_VERSION = 'calc-v(\d+\.\d+\.\d+)'/) || [])[1] === V, 'sw.js: CACHE_VERSION = calc-v' + V);
ok((read('fresh.js').match(/const V = '(\d+\.\d+\.\d+)'/) || [])[1] === V, 'fresh.js: V = ' + V);
ok((read('style.css').match(/--cd-ver:"(\d+\.\d+\.\d+)"/) || [])[1] === V, 'style.css: --cd-ver = ' + V);

const pages = fs.readdirSync(D).filter(f => f.endsWith('.html'));
ok(pages.length >= 5, pages.length + ' páginas HTML');
pages.forEach(f => {
  const s = read(f);
  const refs = [...s.matchAll(/(?:href|src)="\/?([a-z-]+\.(?:css|js))(\?v=[^"]*)?"/g)];
  ok(refs.length > 0, f + ': usa CSS/JS locais');
  refs.forEach(m => ok(m[2] === '?v=' + V, f + ': ' + m[1] + m[2] + ' tem ?v=' + V));
  ok(/<link rel="stylesheet" href="\/?style\.css\?v=[^"]+">\n<script src="\/?fresh\.js\?v=[^"]+"><\/script>/.test(s), f + ': fresh.js logo depois do style.css');
});

if (fails) { console.error('\n' + fails + ' verificação(ões) falharam. Suba a versão em todos os lugares juntos.'); process.exit(1); }
console.log('\nVersão ' + V + ' igual em todos os arquivos.');
