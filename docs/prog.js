/*
 * CalcDirect — motor da calculadora de Programador.
 * Inteiros de até 64 bits em complemento de dois (BigInt), como na Calculadora do Windows:
 * QWORD (64), DWORD (32), WORD (16) e BYTE (8) bits; bases HEX, DEC, OCT e BIN;
 * operações bit a bit (AND, OR, XOR, NAND, NOR, NOT) e deslocamentos (aritmético,
 * lógico e rotação circular). Não usa eval nem new Function. Navegador: window.CalcProg;
 * Node: module.exports (testes).
 */
(function (root) {
  'use strict';

  const WORDS = Object.freeze({ QWORD: 64, DWORD: 32, WORD: 16, BYTE: 8 });
  const BASES = Object.freeze({ HEX: 16, DEC: 10, OCT: 8, BIN: 2 });
  const SHIFTS = Object.freeze({ aritmetico: 'Deslocamento aritmético', logico: 'Deslocamento lógico', rotacao: 'Rotação circular' });

  const wrap = (v, bits) => BigInt.asIntN(bits, v);
  const unsigned = (v, bits) => BigInt.asUintN(bits, v);

  /** Valor (com sinal) → texto na base, como a Calculadora do Windows mostra. */
  function toBase(v, base, bits) {
    v = wrap(v, bits);
    if (base === 10) return v.toString(10);
    return unsigned(v, bits).toString(base).toUpperCase();
  }

  /** Agrupa os dígitos para leitura: DEC 1.234.567, HEX/BIN de 4 em 4, OCT de 3 em 3. */
  function group(txt, base) {
    const neg = txt.startsWith('-');
    let s = neg ? txt.slice(1) : txt;
    const size = base === 10 ? 3 : base === 8 ? 3 : 4;
    const sep = base === 10 ? '.' : ' ';
    let out = '';
    while (s.length > size) { out = sep + s.slice(-size) + out; s = s.slice(0, -size); }
    return (neg ? '−' : '') + s + out;
  }

  const DIGITS = '0123456789ABCDEF';
  /** Texto digitado na base → BigInt (sem sinal; o sinal vem do ±). */
  function parseIn(txt, base) {
    const s = String(txt).toUpperCase().replace(/[\s.]/g, '');
    if (!s) return 0n;
    let v = 0n;
    const b = BigInt(base);
    for (const ch of s) {
      const d = DIGITS.indexOf(ch);
      if (d < 0 || d >= base) throw 'dígito inválido para a base';
      v = v * b + BigInt(d);
    }
    return v;
  }

  /** Dígitos permitidos na base (para habilitar as teclas). */
  const allowed = base => DIGITS.slice(0, base).split('');

  function shiftLeft(a, n, bits, mode) {
    if (mode === 'rotacao') {
      const k = BigInt(Number(n % BigInt(bits)));
      const u = unsigned(a, bits);
      return wrap((u << k) | (u >> (BigInt(bits) - k)), bits);
    }
    return wrap(a << n, bits); // aritmético e lógico são iguais para a esquerda
  }
  function shiftRight(a, n, bits, mode) {
    if (mode === 'rotacao') {
      const k = BigInt(Number(n % BigInt(bits)));
      const u = unsigned(a, bits);
      return wrap((u >> k) | (u << (BigInt(bits) - k)), bits);
    }
    if (mode === 'logico') return wrap(unsigned(a, bits) >> n, bits);
    return wrap(wrap(a, bits) >> n, bits); // aritmético: repete o bit de sinal
  }

  // Precedência, da menor para a maior (como em C): OR/NOR < XOR < AND/NAND < << >> < + − < × ÷ %
  const LEVELS = [['OR', 'NOR'], ['XOR'], ['AND', 'NAND'], ['<<', '>>'], ['+', '−'], ['×', '÷', '%']];

  /**
   * Avalia uma lista de tokens: { n: BigInt } | { op: '+' | ... } | { p: '(' | ')' }.
   * Cada operação é ajustada ao tamanho da palavra (estouro dá a volta, como no Windows).
   */
  function evaluate(tokens, bits, mode) {
    bits = bits || 64;
    mode = mode || 'aritmetico';
    let i = 0;
    const peek = () => tokens[i];
    const isOp = list => tokens[i] && tokens[i].op && list.includes(tokens[i].op);

    function level(k) {
      if (k === LEVELS.length) return unary();
      let v = level(k + 1);
      while (isOp(LEVELS[k])) {
        const op = tokens[i++].op;
        const r = level(k + 1);
        v = apply(op, v, r);
      }
      return v;
    }
    function apply(op, a, b) {
      switch (op) {
        case '+': return wrap(a + b, bits);
        case '−': return wrap(a - b, bits);
        case '×': return wrap(a * b, bits);
        case '÷': if (b === 0n) throw 'divisão por zero'; return wrap(a / b, bits);
        case '%': if (b === 0n) throw 'divisão por zero'; return wrap(a % b, bits);
        case 'AND': return wrap(a & b, bits);
        case 'OR': return wrap(a | b, bits);
        case 'XOR': return wrap(a ^ b, bits);
        case 'NAND': return wrap(~(a & b), bits);
        case 'NOR': return wrap(~(a | b), bits);
        case '<<': return shiftLeft(a, unsigned(b, bits), bits, mode);
        case '>>': return shiftRight(a, unsigned(b, bits), bits, mode);
      }
      throw 'operação desconhecida';
    }
    function unary() {
      const t = peek();
      if (!t) throw 'incompleto';
      if (t.op === '−') { i++; return wrap(-unary(), bits); }
      if (t.op === 'NOT') { i++; return wrap(~unary(), bits); }
      if (t.p === '(') {
        i++;
        const v = level(0);
        if (peek() && peek().p === ')') i++; // parêntese esquecido fecha sozinho no fim
        else if (peek()) throw 'falta )';
        return v;
      }
      if (typeof t.n === 'bigint') { i++; return wrap(t.n, bits); }
      throw 'incompleto';
    }

    if (!tokens.length) return 0n;
    const v = level(0);
    if (i < tokens.length) throw 'expressão inválida';
    return v;
  }

  /** Expressão em texto (para a linha de cima do visor), com os números na base atual. */
  function show(tokens, base, bits) {
    return tokens.map(t => {
      if (typeof t.n === 'bigint') return group(toBase(t.n, base, bits), base);
      if (t.p) return t.p;
      return ' ' + t.op + ' ';
    }).join('').replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim();
  }

  /** Liga/desliga o bit `pos` (0 = menos significativo). */
  const flipBit = (v, pos, bits) => wrap(unsigned(v, bits) ^ (1n << BigInt(pos)), bits);
  const bitAt = (v, pos, bits) => (unsigned(v, bits) >> BigInt(pos)) & 1n;

  const api = Object.freeze({ WORDS, BASES, SHIFTS, wrap, unsigned, toBase, group, parseIn, allowed, evaluate, show, flipBit, bitAt });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalcProg = api;
})(typeof self !== 'undefined' ? self : this);
