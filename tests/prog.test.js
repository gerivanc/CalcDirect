// Testes da calculadora de Programador (docs/prog.js). Sem dependências.
'use strict';
const path = require('node:path');
const P = require(path.join(__dirname, '..', 'docs', 'prog.js'));

let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) fail++; };
const n = v => ({ n: BigInt(v) });
const o = op => ({ op });
const ev = (toks, bits, mode) => { try { return P.evaluate(toks, bits, mode); } catch (e) { return 'ERRO: ' + e; } };

// Bases (como os campos HEX/DEC/OCT/BIN do Windows)
ok(P.toBase(255n, 16, 64) === 'FF' && P.toBase(255n, 8, 64) === '377' && P.toBase(255n, 2, 64) === '11111111', '255 = FF = 377 = 11111111');
ok(P.toBase(-1n, 16, 64) === 'FFFFFFFFFFFFFFFF', '−1 em QWORD = FFFF FFFF FFFF FFFF');
ok(P.toBase(-1n, 16, 8) === 'FF' && P.toBase(-1n, 10, 8) === '-1', '−1 em BYTE = FF');
ok(P.toBase(200n, 10, 8) === '-56', '200 não cabe em BYTE com sinal: vira −56 (como no Windows)');
ok(P.group('1234567', 10) === '1.234.567' && P.group('11111111', 2) === '1111 1111' && P.group('FFFFF', 16) === 'F FFFF', 'agrupamento de dígitos');
ok(P.parseIn('ff', 16) === 255n && P.parseIn('777', 8) === 511n && P.parseIn('1010', 2) === 10n, 'leitura de HEX, OCT e BIN');
let bad = false; try { P.parseIn('2', 2); } catch { bad = true; } ok(bad, 'dígito 2 é recusado em BIN');
ok(P.allowed(16).join('') === '0123456789ABCDEF' && P.allowed(8).length === 8, 'teclas liberadas por base');

// Aritmética inteira e precedência
ok(ev([n(2), o('+'), n(3), o('×'), n(4)]) === 14n, '2 + 3 × 4 = 14');
ok(ev([{ p: '(' }, n(2), o('+'), n(3), { p: ')' }, o('×'), n(4)]) === 20n, '(2 + 3) × 4 = 20');
ok(ev([n(7), o('÷'), n(2)]) === 3n && ev([n(-7), o('÷'), n(2)]) === -3n, 'divisão inteira trunca para zero (7 ÷ 2 = 3; −7 ÷ 2 = −3)');
ok(ev([n(17), o('%'), n(5)]) === 2n, '17 % 5 = 2 (resto)');
ok(ev([n(1), o('÷'), n(0)]) === 'ERRO: divisão por zero', 'divisão por zero é recusada');
ok(ev([n(127), o('+'), n(1)], 8) === -128n, 'estouro em BYTE dá a volta: 127 + 1 = −128');
ok(ev([n('9223372036854775807'), o('+'), n(1)], 64) === -9223372036854775808n, 'estouro em QWORD dá a volta');
ok(ev([{ p: '(' }, n(1), o('+'), n(2)]) === 3n, 'parêntese esquecido fecha sozinho');

// Bit a bit
ok(ev([n(0b1100), o('AND'), n(0b1010)]) === 0b1000n, '1100 AND 1010 = 1000');
ok(ev([n(0b1100), o('OR'), n(0b1010)]) === 0b1110n, '1100 OR 1010 = 1110');
ok(ev([n(0b1100), o('XOR'), n(0b1010)]) === 0b0110n, '1100 XOR 1010 = 0110');
ok(P.toBase(ev([n(0b1100), o('NAND'), n(0b1010)], 8), 2, 8) === '11110111', '1100 NAND 1010 = 11110111 (BYTE)');
ok(P.toBase(ev([n(0b1100), o('NOR'), n(0b1010)], 8), 2, 8) === '11110001', '1100 NOR 1010 = 11110001 (BYTE)');
ok(ev([o('NOT'), n(0)], 64) === -1n && P.toBase(ev([o('NOT'), n(0x0F)], 8), 16, 8) === 'F0', 'NOT 0 = −1; NOT 0F = F0 (BYTE)');
ok(ev([n(6), o('OR'), n(1), o('AND'), n(3)]) === 7n, 'AND antes de OR: 6 OR (1 AND 3) = 7');

// Deslocamentos
ok(ev([n(1), o('<<'), n(4)]) === 16n, '1 << 4 = 16');
ok(ev([n(-16), o('>>'), n(2)], 64, 'aritmetico') === -4n, 'aritmético: −16 >> 2 = −4 (mantém o sinal)');
ok(P.toBase(ev([n(-16), o('>>'), n(2)], 8, 'logico'), 2, 8) === '111100', 'lógico: 11110000 >> 2 = 00111100 (BYTE)');
ok(P.toBase(ev([n(0x81), o('<<'), n(1)], 8, 'rotacao'), 2, 8) === '11', 'rotação: 10000001 ⟲ 1 = 00000011 (BYTE)');
ok(P.toBase(ev([n(0x81), o('>>'), n(1)], 8, 'rotacao'), 2, 8) === '11000000', 'rotação: 10000001 ⟳ 1 = 11000000 (BYTE)');
ok(P.toBase(ev([n(1), o('>>'), n(1)], 64, 'rotacao'), 16, 64) === '8000000000000000', 'rotação em QWORD: bit 0 vai para o bit 63');

// Bits
ok(P.flipBit(0n, 3, 64) === 8n && P.bitAt(8n, 3, 64) === 1n && P.bitAt(8n, 2, 64) === 0n, 'liga e lê bits individuais');
ok(P.flipBit(0n, 7, 8) === -128n, 'ligar o bit 7 em BYTE dá −128');
ok(P.show([n(255), o('AND'), { p: '(' }, n(15), { p: ')' }], 16, 64) === 'FF AND (F)', 'expressão exibida na base atual');
ok(Object.isFrozen(P), 'API imutável');

if (fail) { console.error(`\n${fail} teste(s) falharam`); process.exit(1); }
console.log('\nTodos os testes do Programador passaram.');
