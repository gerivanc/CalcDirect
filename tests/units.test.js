// Testes do conversor de unidades da CalcDirect (docs/units.js). Sem dependências.
'use strict';
const path = require('node:path');
const U = require(path.join(__dirname, '..', 'docs', 'units.js'));
const { fmt } = require(path.join(__dirname, '..', 'docs', 'core.js'));

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✔' : '✘'} ${msg}`); if (!cond) fail++; };

// [grandeza, valor, de, para, esperado formatado] — inclui os exemplos resolvidos da página
const cases = [
  ['massa', 2.5, 'kg', 'g', '2.500'], ['massa', 4, 'mg', 'kg', '0,000004'], ['massa', 1, 't', 'kg', '1.000'],
  ['volume', 4.5, 'm3', 'dm3', '4.500'], ['volume', 300, 'cm3', 'L', '0,3'], ['volume', 1, 'L', 'mL', '1.000'], ['volume', 1, 'cm3', 'mL', '1'],
  ['pressao', 2, 'atm', 'kPa', '202,65'], ['pressao', 1, 'atm', 'mmHg', '760'], ['pressao', 1, 'atm', 'cmHg', '76'],
  ['pressao', 200, 'mmHg', 'cmHg', '20'], ['pressao', 1, 'atm', 'Pa', '101.325'],
  ['temperatura', 45, 'C', 'F', '113'], ['temperatura', 200, 'K', 'C', '−73,15'], ['temperatura', -40, 'C', 'F', '−40'],
  ['temperatura', 0, 'C', 'K', '273,15'], ['temperatura', 212, 'F', 'C', '100'],
  ['comprimento', 5, 'km', 'dm', '50.000'], ['comprimento', 500, 'mm', 'cm', '50'], ['comprimento', 1, 'm', 'cm', '100'],
  ['energia', 2600, 'kcal', 'kJ', '10.878,4'], ['energia', 1, 'cal', 'J', '4,184'],
  ['tempo', 6, 'h', 's', '21.600'], ['tempo', 600, 's', 'min', '10'],
  ['mol', 1, 'mol', 'ent', '6,02214076E23'], ['mol', 6.02214076e23, 'ent', 'mol', '1'],
  // Unidades da Calculadora do Windows (valores de referência exatos ou oficiais)
  ['massa', 1, 'lb', 'g', '453,59237'], ['massa', 1, 'lb', 'oz', '16'], ['massa', 1, 'st', 'lb', '14'], ['massa', 1, 'ct', 'mg', '200'],
  ['massa', 1, 'tUS', 'lb', '2.000'], ['massa', 1, 'tUK', 'kg', '1.016,0469088'], ['massa', 1, 'hg', 'dag', '10'],
  ['volume', 1, 'galUS', 'L', '3,785411784'], ['volume', 1, 'galUK', 'L', '4,54609'], ['volume', 1, 'galUS', 'flozUS', '128'],
  ['volume', 1, 'xicUS', 'csUS', '16'], ['volume', 1, 'csUS', 'ccUS', '3'], ['volume', 1, 'ft3', 'L', '28,316846592'],
  ['volume', 1, 'in3', 'cm3', '16,387064'], ['volume', 1, 'ptUK', 'flozUK', '20'], ['volume', 1, 'bbl', 'galUS', '42'], ['volume', 1, 'xicBR', 'mL', '240'],
  ['pressao', 1, 'bar', 'kPa', '100'], ['pressao', 1, 'psi', 'Pa', '6.894,75729317'], ['pressao', 1, 'kgfcm2', 'kPa', '98,0665'],
  ['pressao', 10, 'mca', 'kgfcm2', '1'], ['pressao', 1013.25, 'hPa', 'atm', '1'], ['pressao', 1, 'MPa', 'bar', '10'],
  ['comprimento', 1, 'in', 'cm', '2,54'], ['comprimento', 1, 'ft', 'in', '12'], ['comprimento', 1, 'yd', 'ft', '3'],
  ['comprimento', 1, 'mi', 'km', '1,609344'], ['comprimento', 1, 'nmi', 'm', '1.852'], ['comprimento', 1, 'um', 'nm', '1.000'], ['comprimento', 1, 'dam', 'dm', '100'],
  ['energia', 1, 'kWh', 'kJ', '3.600'], ['energia', 1, 'BTU', 'J', '1.055,05585262'], ['energia', 1, 'eV', 'J', '1,602176634E−19'], ['energia', 1, 'ftlbf', 'J', '1,35581794833'],
  ['tempo', 1, 'dia', 'h', '24'], ['tempo', 1, 'sem', 'dia', '7'], ['tempo', 1, 'ano', 'dia', '365'], ['tempo', 1, 's', 'us', '1.000.000'], ['tempo', 1, 'ms', 'us', '1.000'],
  ['mol', 1, 'kmol', 'mol', '1.000'], ['mol', 1, 'mol', 'mmol', '1.000'], ['mol', 1, 'umol', 'nmol', '1.000'],
  ['area', 1, 'ha', 'm2', '10.000'], ['area', 1, 'km2', 'ha', '100'], ['area', 1, 'ac', 'm2', '4.046,8564224'], ['area', 1, 'ft2', 'in2', '144'],
  ['area', 1, 'alqSP', 'ha', '2,42'], ['area', 1, 'alqGO', 'ha', '4,84'], ['area', 1, 'mi2', 'ac', '640'], ['area', 1, 'a', 'm2', '100'],
  ['velocidade', 36, 'kmh', 'ms', '10'], ['velocidade', 1, 'mph', 'kmh', '1,609344'], ['velocidade', 1, 'kn', 'kmh', '1,852'],
  ['velocidade', 1, 'mach', 'ms', '340,3'], ['velocidade', 1, 'ms', 'cms', '100'], ['velocidade', 1, 'fts', 'ms', '0,3048'],
  ['potencia', 1, 'cv', 'W', '735,49875'], ['potencia', 1, 'hp', 'W', '745,699871582'], ['potencia', 1, 'kW', 'W', '1.000'],
  ['potencia', 12000, 'BTUh', 'kW', '3,51685284207'], ['potencia', 1, 'BTUmin', 'BTUh', '60'], ['potencia', 1, 'MW', 'kW', '1.000'],
  ['dados', 1, 'B', 'bit', '8'], ['dados', 1, 'nib', 'bit', '4'], ['dados', 1, 'KB', 'B', '1.000'], ['dados', 1, 'KiB', 'B', '1.024'],
  ['dados', 1, 'GiB', 'MiB', '1.024'], ['dados', 300, 'Mbit', 'MB', '37,5'], ['dados', 1, 'TB', 'GB', '1.000'], ['dados', 1, 'YB', 'ZB', '1.000'],
  ['dados', 1, 'Kibit', 'bit', '1.024'], ['dados', 1, 'PiB', 'TiB', '1.024'],
  ['angulo', 180, 'deg', 'rad', '3,14159265359'], ['angulo', 1, 'volta', 'deg', '360'], ['angulo', 1, 'deg', 'arcmin', '60'],
  ['angulo', 1, 'arcmin', 'arcsec', '60'], ['angulo', 100, 'grad', 'deg', '90'], ['angulo', 1, 'volta', 'grad', '400'],
  ['forca', 1, 'kN', 'N', '1.000'], ['forca', 1, 'kgf', 'N', '9,80665'], ['forca', 1, 'kN', 'kgf', '101,971621298'], ['forca', 1500, 'kN', 'kgf', '152.957,431947'], ['forca', 1, 'tf', 'kN', '9,80665'],
  ['forca', 1, 'kip', 'lbf', '1.000'], ['forca', 1, 'lbf', 'N', '4,44822161526'], ['forca', 1, 'N', 'dyn', '100.000'], ['forca', 1, 'daN', 'N', '10'],
  ['forca', 1, 'kNm', 'Nm', '1.000'], ['forca', 1, 'kNm', 'kNcm', '100'], ['forca', 1, 'tfm', 'kNm', '9,80665'], ['forca', 20, 'kNm', 'tfm', '2,03943242596'],
  ['forca', 1, 'kgfm', 'kgfcm', '100'], ['forca', 1, 'lbfft', 'lbfin', '12'], ['forca', 1, 'kipft', 'lbfft', '1.000'], ['forca', 1, 'MNm', 'kNm', '1.000'],
  // v1.9.0
  ['aceleracao', 1, 'g0', 'ms2', '9,80665'], ['aceleracao', 1, 'ms2', 'kmhs', '3,6'], ['aceleracao', 1, 'cms2', 'mGal', '1.000'], ['aceleracao', 1, 'g0', 'fts2', '32,1740485564'], ['aceleracao', 1, 'kmhs', 'kmh2', '3.600'],
  ['taxa-dados', 500, 'Mbps', 'MBs', '62,5'], ['taxa-dados', 1, 'Gbps', 'Mbps', '1.000'], ['taxa-dados', 1, 'MiBs', 'KiBs', '1.024'], ['taxa-dados', 1, 'GiBs', 'Gibps', '8'],
  ['frequencia', 3600, 'rpm', 'Hz', '60'], ['frequencia', 1, 'rps', 'rads', '6,28318530718'], ['frequencia', 1, 'Hz', 'grs', '360'], ['frequencia', 2.4, 'GHz', 'MHz', '2.400'], ['frequencia', 72, 'bpm', 'Hz', '1,2'],
  ['densidade', 1, 'gcm3', 'kgm3', '1.000'], ['densidade', 1, 'lbft3', 'kgm3', '16,018463374'], ['densidade', 1, 'lbgal', 'gL', '119,826427317'], ['densidade', 1, 'lbin3', 'ozin3', '16'], ['densidade', 2500, 'kgm3', 'tm3', '2,5'],
  ['vazao', 10, 'Ls', 'm3h', '36'], ['vazao', 1, 'm3h', 'Lmin', '16,6666666667'], ['vazao', 1, 'gpmUS', 'Lmin', '3,785411784'], ['vazao', 1, 'ft3s', 'cfm', '60'], ['vazao', 1, 'bbld', 'm3d', '0,158987294928'], ['vazao', 36, 'th', 'kgs', '10'],
  ['consumo', 12.5, 'kmL', 'L100', '8'], ['consumo', 8, 'L100', 'kmL', '12,5'], ['consumo', 30, 'mpgUS', 'kmL', '12,7543112229'], ['consumo', 1, 'mpgUS', 'L100', '235,214583333'], ['consumo', 5, 'L100', 'Lkm', '0,05'], ['consumo', 25, 'mpgUS', 'gal100', '4'],
  ['viscosidade', 1, 'Pas', 'cP', '1.000'], ['viscosidade', 1, 'P', 'mPas', '100'], ['viscosidade', 1, 'St', 'cSt', '100'], ['viscosidade', 1, 'lbfsft2', 'Pas', '47,8802589803'], ['viscosidade', 1, 'ft2s', 'm2s', '0,09290304'],
  ['corrente', 0.25, 'A', 'mA', '250'], ['corrente', 1, 'abA', 'A', '10'], ['corrente', 1, 'A', 'statA', '2.997.924.580'], ['tensao', 13.8, 'kV', 'V', '13.800'], ['tensao', 1, 'statV', 'V', '299,792458'],
  ['resistencia', 4.7, 'kohm', 'ohm', '4.700'], ['resistencia', 1, 'Gohm', 'Mohm', '1.000'], ['carga', 5000, 'mAh', 'Ah', '5'], ['carga', 1, 'Ah', 'C', '3.600'], ['carga', 1, 'Fd', 'C', '96.485,3321233'], ['carga', 1, 'e', 'C', '1,602176634E−19'],
  ['luminosidade', 1, 'fc', 'lx', '10,7639104167'], ['luminosidade', 1, 'fL', 'cdm2', '3,42625909964'], ['luminosidade', 1, 'ph', 'lx', '10.000'], ['luminosidade', 1, 'sb', 'nit', '10.000'],
  ['concentracao', 0.9, 'pct', 'gL', '9'], ['concentracao', 100, 'mgdL', 'gL', '1'], ['concentracao', 1, 'ppm', 'mgL', '1'], ['concentracao', 0.5, 'molL', 'mmolL', '500'],
  ['radioatividade', 10, 'mCi', 'MBq', '370'], ['radioatividade', 1, 'Ci', 'GBq', '37'], ['radioatividade', 1, 'Gy', 'rd', '100'], ['radioatividade', 2.4, 'mSv', 'mrem', '240'], ['radioatividade', 60, 'dpm', 'Bq', '1']
];
for (const [c, v, de, para, want] of cases) {
  let got;
  try { got = fmt(U.convert(c, v, de, para), { exato: true }); } catch (e) { got = 'ERRO: ' + e; }
  ok(got === want, `${c}: ${v} ${de} → ${para} = ${got}${got === want ? '' : ` (esperado ${want})`}`);
}

// Ida e volta em todas as combinações de unidades de cada grandeza
let roundTrip = true;
for (const cat of U.CATS) for (const a of cat.unidades) for (const b of cat.unidades) {
  if (a.g !== b.g) continue; // força e momento: cada tipo só converte no próprio grupo
  const back = U.convert(cat.id, U.convert(cat.id, 123.456, a.id, b.id), b.id, a.id);
  if (Math.abs(back - 123.456) > 1e-9) { roundTrip = false; console.log(`  ida e volta falhou: ${cat.id} ${a.id}↔${b.id}`); }
}
ok(roundTrip, 'ida e volta preserva o valor em todas as combinações');
ok(U.CATS.length === 28, '28 grandezas (as 14 da v1.8.0 e mais 14 de física, engenharia e química)');
ok(U.CATS.slice(0, 8).map(c => c.id).join() === 'massa,volume,pressao,temperatura,comprimento,energia,tempo,mol', 'as 8 grandezas do roteiro vêm primeiro, na ordem original');
ok(U.CATS.every(c => c.unidades.filter(u => u.si).length === (c.semSI ? 0 : c.grupos ? Object.keys(c.grupos).length : 1)), 'cada grandeza (ou cada tipo, em força e momento) tem exatamente uma unidade-padrão do SI (dados não têm)');
// Força e momento: N não vira N·m, e o "para" só lista o tipo do "de"
let cruza = 'não lançou';
try { U.convert('forca', 1, 'kN', 'kNm'); } catch (e) { cruza = e; }
ok(cruza === 'tipos diferentes', 'força não converte em momento (kN → kN·m recusado)');
ok(U.mesmoTipo(U.byId('forca'), 'kN').length === 9 && U.mesmoTipo(U.byId('forca'), 'kNm').length === 10, 'força e momento: 9 unidades de força e 10 de momento');
for (const [c, a, b] of [['vazao', 'Ls', 'kgs'], ['viscosidade', 'cP', 'cSt'], ['luminosidade', 'lx', 'nit'], ['concentracao', 'gL', 'molL'], ['radioatividade', 'Gy', 'Sv'], ['radioatividade', 'Bq', 'Gy']]) {
  let r = 'converteu';
  try { U.convert(c, 1, a, b); } catch (e) { r = e; }
  ok(r === 'tipos diferentes', `${c}: ${a} → ${b} recusado (tipos diferentes)`);
}
let zero = 'converteu';
try { U.convert('consumo', 0, 'kmL', 'L100'); } catch (e) { zero = e; }
ok(zero === 'sem inverso', 'consumo: 0 km/L não tem equivalente em L/100 km');
ok(U.CATS.every(c => !c.grupos || Object.keys(c.grupos).every(g => c.unidades.filter(u => u.g === g).length >= 2)), 'cada tipo tem pelo menos duas unidades para converter');
ok(U.CATS.filter(c => c.grupos).every(c => c.unidades.every(u => c.grupos[u.g])), 'toda unidade de grandeza com tipos tem um tipo conhecido');
ok(U.CATS.every(c => new Set(c.unidades.map(u => u.id)).size === c.unidades.length), 'nenhuma unidade repetida dentro da grandeza');
ok(U.CATS.every(c => c.escala || c.unidades.every(u => u.f > 0 && isFinite(u.f))), 'todo fator de conversão é um número positivo');
ok(U.CATS.every(c => c.exemplos.every(([v, de, para]) => { try { U.convert(c.id, v, de, para); return true; } catch (e) { return false; } })), 'todos os exemplos resolvidos convertem');
ok(U.CATS.reduce((n, c) => n + c.unidades.length, 0) >= 150, U.CATS.reduce((n, c) => n + c.unidades.length, 0) + ' unidades no total');

// O menu ≡ da calculadora lista todas as grandezas (seção Conversor)
const idx = require('node:fs').readFileSync(path.join(__dirname, '..', 'docs', 'index.html'), 'utf8');
for (const c of U.CATS) ok(idx.includes(`href="unidades.html#${c.id}"`), `menu Conversor tem ${c.curto || c.nome}`);
const js = require('node:fs').readFileSync(path.join(__dirname, '..', 'docs', 'unidades.js'), 'utf8');
for (const c of U.CATS) ok(new RegExp('\\b' + c.id + "'?: \\[").test(js), `unidades.js tem valor inicial para ${c.id}`);

const doMenu = [...idx.matchAll(/href="unidades\.html#([\w-]+)"/g)].map(m => m[1]);
ok(doMenu.join() === U.CATS.map(c => c.id).join(), 'o menu e as abas têm as mesmas grandezas, na mesma ordem');

// Leitura de números no padrão brasileiro
const parses = [['2,5', 2.5], ['1.250,75', 1250.75], ['1.250', 1250], ['-40', -40], ['−3,5', -3.5], ['0,000004', 0.000004], ['6,02E23', 6.02e23], ['2.5', 2.5]];
for (const [t, want] of parses) {
  let got;
  try { got = U.parse(t); } catch (e) { got = 'ERRO'; }
  ok(got === want, `ler "${t}" = ${got}`);
}
for (const t of ['', 'abc', '1,2,3', '2..5', '--1', '1e']) {
  let threw = false;
  try { U.parse(t); } catch { threw = true; }
  ok(threw, `"${t}" é recusado`);
}
let below = false;
try { U.convert('temperatura', -300, 'C', 'K'); } catch (e) { below = e === 'abaixo do zero absoluto'; }
ok(below, '−300 °C é recusado (abaixo do zero absoluto)');

if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes do conversor passaram.');
