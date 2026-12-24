// Testes da conversão de Moeda (docs/money.js e docs/rates.json). Sem dependências.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const M = require(path.join(__dirname, '..', 'docs', 'money.js'));

let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) fail++; };

// O rates.json do repositório (cópia de reserva) precisa estar válido
const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'rates.json'), 'utf8'));
let data;
try { data = M.validate(raw); } catch (e) { data = null; }
ok(!!data, 'docs/rates.json é válido (base USD, com BRL)');
ok(raw.atribuicao === 'Rates By Exchange Rate API' && /^https:\/\/www\.exchangerate-api\.com/.test(raw.link), 'atribuição da fonte presente (exigida pelos termos)');
ok(!Number.isNaN(Date.parse(raw.atualizado)), 'data da cotação legível');

// Conversões com taxas fixas de exemplo
const T = { USD: 1, BRL: 5.7705, EUR: 0.9269, JPY: 161.4 };
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
ok(near(M.convert(1, 'USD', 'BRL', T), 5.7705), '1 USD = 5,7705 BRL');
ok(near(M.convert(100, 'BRL', 'USD', T), 100 / 5.7705), '100 BRL em USD');
ok(near(M.convert(10, 'EUR', 'BRL', T), 10 / 0.9269 * 5.7705), 'cruzada EUR → BRL passa pelo dólar');
ok(near(M.convert(M.convert(123.45, 'BRL', 'JPY', T), 'JPY', 'BRL', T), 123.45), 'ida e volta preserva o valor');
let bad = false; try { M.convert(1, 'USD', 'XXX', T); } catch { bad = true; } ok(bad, 'moeda inexistente é recusada');

// Formatação brasileira
ok(M.amount(5.7705) === '5,77' && M.amount(1250.5) === '1.250,50' && M.amount(2000) === '2.000', 'valores com 2 casas e milhar com ponto');
ok(M.amount(0.001734) === '0,001734', 'valor pequeno mantém algarismos significativos');
ok(M.rate(5.7705) === '5,7705' && M.rate(0.000159) === '0,000159', 'taxa com 4 casas (ou 6 algarismos quando pequena)');

// Nomes e símbolos em português, vindos do Intl
ok(M.nameOf('BRL') === 'Real brasileiro' && M.nameOf('USD') === 'Dólar americano', `nomes: ${M.nameOf('BRL')}, ${M.nameOf('USD')}`);
ok(M.symbolOf('BRL') === 'R$' && M.symbolOf('USD') === 'US$' && M.symbolOf('PYG') === '₲', `símbolos: ${M.symbolOf('BRL')}, ${M.symbolOf('USD')}, ${M.symbolOf('PYG')}`);
const l = M.list({ ...T, ARS: 1629, ZAR: 18 });
ok(l.top[0] === 'BRL' && l.top[1] === 'USD' && l.rest.includes('ZAR'), 'Real e Dólar no topo da lista; demais em ordem alfabética');

for (const b of [null, { base: 'EUR', taxas: {} }, { base: 'USD', taxas: { USD: 1 } }]) {
  let threw = false; try { M.validate(b); } catch { threw = true; } ok(threw, 'cotações inválidas são recusadas');
}
// Boletim do Banco Central: vale só quando é mais recente que a cotação diária
const dia = { base: 'USD', atualizado: '2026-12-24T00:02:31Z', taxas: { USD: 1, BRL: 5.65, EUR: 0.93, ARS: 1629 } };
const novo = M.validate({ ...dia, bcb: { atualizado: '2026-12-24T15:05:00Z', taxas: { BRL: 5.7, EUR: 0.92, USD: 2, GBP: 'x' } } });
ok(novo.taxas.BRL === 5.7 && novo.taxas.EUR === 0.92 && novo.taxas.ARS === 1629 && novo.taxas.USD === 1, 'boletim mais novo substitui só as moedas dele');
ok(M.origem(novo, 'USD', 'BRL').bancoCentral && M.origem(novo, 'EUR', 'BRL').atualizado === '2026-12-24T15:05:00Z', 'par do Banco Central mostra a data do boletim');
ok(!M.origem(novo, 'BRL', 'ARS').bancoCentral && M.origem(novo, 'BRL', 'ARS').atualizado === dia.atualizado, 'par com moeda diária mostra a data mais antiga');
const velho = M.validate({ ...dia, bcb: { atualizado: '2026-12-23T16:05:00Z', taxas: { BRL: 5.7 } } });
ok(velho.taxas.BRL === 5.65 && velho.oficial === null, 'boletim mais antigo que a cotação diária é ignorado');
ok(M.validate({ ...dia, bcb: { atualizado: 'x', taxas: null } }).taxas.BRL === 5.65, 'boletim inválido não derruba a Moeda');
// Conta com as quatro operações no teclado
const { evaluate } = require(path.join(__dirname, '..', 'docs', 'core.js'));
const type = (s, from = '0') => (s.match(/00|./g) || []).reduce((a, k) => M.key(a, k), from);
const conta = s => M.total(type(s), evaluate);
ok(conta('100+50') === 150 && conta('100−30') === 70 && conta('12×3') === 36 && conta('100÷8') === 12.5, 'soma, subtração, multiplicação e divisão');
ok(conta('10+5×2') === 20 && conta('1,5+2,25') === 3.75, '× antes de +; números com vírgula');
ok(near(conta('0,1+0,2'), 0.3) && conta('0,3−0,1−0,2') === 0, 'sem ruído de ponto flutuante perto de zero');
ok(type('5+×') === '5×' && type('5,+2') === '5+2' && type('5+,5') === '5+0,5', 'operação trocada, vírgula solta e vírgula sem zero');
ok(conta('100+') === 100 && M.hasOp('100+') && !M.hasOp('−5'), 'conta incompleta usa o que já foi digitado');
ok(type('1,23456') === '1,2345' && type('5+1,23456') === '5+1,2345' && type('5+007') === '5+7', 'limite de casas e zeros à esquerda valem em cada número');
ok(M.key('5+2', 'del') === '5+' && M.key('5', 'del') === '0' && M.key('−5', 'del') === '0' && M.key('5+2', 'ce') === '0', 'apagar e limpar');
let zero = ''; try { conta('5÷0'); } catch (e) { zero = e; } ok(zero === 'divisão por zero', 'divisão por zero é avisada');
ok(M.toInput(10 / 3) === '3,3333' && M.toInput(1250.5) === '1250,5' && M.toInput(-5) === '−5', 'resultado volta ao teclado');
ok(M.total(M.key(M.toInput(-5), '+') + '8', evaluate) === 3, 'conta continua de um resultado negativo');
ok(M.showInput('1250,5×3') === '1.250,5 × 3' && M.showInput('−1000+') === '−1.000 +', 'visor com milhar e espaços');
ok(Object.isFrozen(M), 'API imutável');

if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes da Moeda passaram.');
