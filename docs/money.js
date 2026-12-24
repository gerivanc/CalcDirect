/*
 * CalcDirect — motor da conversão de Moeda.
 * As cotações vêm do arquivo rates.json do próprio site (base: dólar americano), que o
 * GitHub Actions confere três vezes por dia. O aparelho nunca fala com o serviço de
 * cotações: só com calc.gerivan.me. Nomes e símbolos em português vêm do próprio
 * navegador (Intl), sem tabela externa. Navegador: window.CalcMoney; Node: module.exports.
 */
(function (root) {
  'use strict';

  // Ordem de destaque no topo da lista: Brasil, vizinhos e as mais usadas no comércio exterior
  const FEATURED = ['BRL', 'USD', 'EUR', 'ARS', 'PYG', 'BOB', 'UYU', 'CLP', 'PEN', 'COP', 'GBP', 'JPY', 'CNY', 'CAD', 'CHF', 'AUD', 'MXN'];

  let names = null, symbols = {};
  function nameOf(code) {
    try {
      if (!names) names = new Intl.DisplayNames(['pt-BR'], { type: 'currency' });
      const n = names.of(code);
      return n && n !== code ? n.charAt(0).toUpperCase() + n.slice(1) : code;
    } catch (e) { return code; }
  }
  function symbolOf(code) {
    if (symbols[code]) return symbols[code];
    // "symbol" separa os dólares (US$, CA$, A$); quando ele só repete o código, tenta o símbolo curto (₲)
    let s = code;
    for (const display of ['symbol', 'narrowSymbol']) {
      try {
        const part = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: code, currencyDisplay: display })
          .formatToParts(1).find(p => p.type === 'currency');
        if (part && part.value !== code) { s = part.value; break; }
      } catch (e) { /* código sem símbolo conhecido */ }
    }
    return (symbols[code] = s);
  }

  /**
   * Confere o formato do rates.json e devolve só as taxas válidas. Se o boletim do Banco
   * Central (campo "bcb") for mais recente que a cotação diária, as moedas dele valem no
   * lugar das diárias, e `oficial` diz quais são e de quando.
   */
  function validate(data) {
    if (!data || data.base !== 'USD' || typeof data.taxas !== 'object') throw 'arquivo de cotações inválido';
    const taxas = {};
    for (const [k, v] of Object.entries(data.taxas)) {
      if (/^[A-Z]{3}$/.test(k) && typeof v === 'number' && isFinite(v) && v > 0) taxas[k] = v;
    }
    if (taxas.USD !== 1 || !taxas.BRL) throw 'cotações sem USD ou BRL';
    let oficial = null;
    const b = data.bcb;
    if (b && b.taxas && typeof b.taxas === 'object' && Date.parse(b.atualizado) > Date.parse(data.atualizado)) {
      const moedas = Object.keys(b.taxas).filter(k => k !== 'USD' && k in taxas && typeof b.taxas[k] === 'number' && isFinite(b.taxas[k]) && b.taxas[k] > 0);
      if (moedas.includes('BRL')) {
        moedas.forEach(k => { taxas[k] = b.taxas[k]; });
        oficial = { atualizado: b.atualizado, moedas };
      }
    }
    return { ...data, taxas, oficial };
  }

  /** Data e fonte do par: Banco Central só quando as duas moedas vêm dele (o dólar é a base). */
  function origem(data, de, para) {
    const o = data.oficial;
    const doBC = !!o && [de, para].every(c => c === 'USD' || o.moedas.includes(c));
    return { atualizado: doBC ? o.atualizado : data.atualizado, bancoCentral: doBC };
  }

  /** Converte `v` de `de` para `para` (as taxas são “quanto vale 1 USD” em cada moeda). */
  function convert(v, de, para, taxas) {
    if (!(de in taxas) || !(para in taxas)) throw 'moeda indisponível';
    if (typeof v !== 'number' || !isFinite(v)) throw 'valor inválido';
    return v / taxas[de] * taxas[para];
  }

  /** Valor com 2 casas (ou mais, para valores pequenos), no padrão brasileiro. */
  function amount(v) {
    const abs = Math.abs(v);
    const opts = abs !== 0 && abs < 0.01
      ? { maximumSignificantDigits: 4 }
      : { minimumFractionDigits: abs >= 1e9 || Number.isInteger(v) && abs >= 1000 ? 0 : 2, maximumFractionDigits: 2 };
    return v.toLocaleString('pt-BR', opts);
  }
  /** Taxa “1 USD = 5,7705 BRL”: 4 casas, ou 6 algarismos significativos quando pequena. */
  function rate(v) {
    return v >= 1 ? v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
      : v.toLocaleString('pt-BR', { maximumSignificantDigits: 6 });
  }

  /** Lista para o seletor: destaque primeiro, depois todas em ordem alfabética de nome. */
  function list(taxas) {
    const codes = Object.keys(taxas);
    const top = FEATURED.filter(c => codes.includes(c));
    const rest = codes.filter(c => !top.includes(c)).sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'pt-BR'));
    return { top, rest };
  }

  // Conta no visor: guardada como se lê ("1250,5×3"), com vírgula decimal e sem ponto de milhar.
  const OPS = '+−×÷';
  const isOp = c => c !== undefined && c !== '' && OPS.includes(c);
  // O sinal de menos no começo é do número (−5), não uma operação
  const hasOp = s => /[+−×÷]/.test(s.slice(1));

  /** Nova conta depois da tecla `k` (algarismo, "00", ",", "del", "ce" ou uma das quatro operações). */
  function key(s, k) {
    const last = s.slice(-1);
    if (k === 'ce') return '0';
    if (k === 'del') return s.length > 1 && !/^−.$/.test(s) ? s.slice(0, -1) : '0';
    if (s.length + k.length > 80) return s;
    if (isOp(k)) return (isOp(last) || last === ',' ? s.slice(0, -1) : s) + k;
    const n = s.match(/[\d,]*$/)[0];                                  // número que está sendo digitado
    const head = s.slice(0, s.length - n.length);
    if (k === ',') return n.includes(',') ? s : head + (n || '0') + ',';
    if (!/^\d+$/.test(k)) return s;
    const dec = n.split(',')[1];
    if (dec !== undefined && dec.length + k.length > 4) return s;     // até 4 casas decimais
    if (n.replace(',', '').length + k.length > 15) return s;          // até 15 algarismos
    return head + (n === '0' || n === '' ? (k === '00' ? '0' : k) : n + k);
  }

  /** Valor da conta (× e ÷ antes de + e −); a operação ainda sem o segundo número é ignorada. */
  function total(s, evaluate) {
    const v = evaluate(s.replace(/[+−×÷]$/, '').replace(/,/g, '.'));
    if (!isFinite(v)) throw 'valor grande demais';
    return Math.abs(v) < 1e-12 ? 0 : v;
  }

  /** Número calculado → texto que o teclado continua editando: até 4 casas, sem ponto de milhar. */
  function toInput(v) {
    const abs = Math.abs(v);
    const opts = abs !== 0 && abs < 0.01 ? { maximumSignificantDigits: 4 } : { maximumFractionDigits: 4 };
    return v.toLocaleString('pt-BR', { ...opts, useGrouping: false }).replace('-', '−');
  }

  /** Conta como aparece no visor: "1.250,5 × 3". */
  function showInput(s) {
    return s.replace(/(\d+)(,\d*)?/g, (m, i, d) => i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d || ''))
      .replace(/(?!^)[+−×÷]/g, ' $& ').trimEnd();
  }

  const api = Object.freeze({ FEATURED, nameOf, symbolOf, validate, origem, convert, amount, rate, list, isOp, hasOp, key, total, toInput, showInput });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalcMoney = api;
})(typeof self !== 'undefined' ? self : this);
