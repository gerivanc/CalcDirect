/*
 * CalcDirect — motor do Cálculo de data.
 * Diferença entre datas (anos, meses e dias; total de dias, semanas e dias úteis) e
 * soma/subtração de anos, meses e dias, como na Calculadora do Windows. Extra para o
 * Brasil: dias úteis descontando os feriados nacionais (Lei 662/1949, Lei 6.802/1980,
 * Lei 14.759/2023 e a Sexta-feira Santa). Datas tratadas em UTC, sem horário de verão.
 * Navegador: window.CalcDates; Node: module.exports (testes).
 */
(function (root) {
  'use strict';

  const DAY = 86400000;
  // Date.UTC trata os anos 0–99 como 1900–1999; setUTCFullYear não tem essa armadilha.
  const utc = (y, m0, d) => { const t = new Date(0); t.setUTCFullYear(y, m0, d); return t.getTime(); };
  /** "2026-12-14" → número de dias desde 1970-01-01 (UTC). */
  function parse(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) throw 'data inválida';
    const y = +m[1], mo = +m[2], d = +m[3];
    const t = utc(y, mo - 1, d);
    const back = new Date(t);
    if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) throw 'data inválida';
    return t / DAY;
  }
  const ymd = n => { const d = new Date(n * DAY); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
  const iso = n => ymd(n).map((v, i) => String(v).padStart(i ? 2 : 4, '0')).join('-');
  const dim = (y, m) => new Date(utc(y, m, 0)).getUTCDate(); // m: 1..12
  const weekday = n => new Date(n * DAY).getUTCDay(); // 0 = domingo

  /** Soma meses mantendo o dia, ou o último dia do mês quando ele não existe (31/01 + 1 mês = 28/02). */
  function addMonths(n, months) {
    const [y, m, d] = ymd(n);
    const total = (y * 12 + (m - 1)) + months;
    const ny = Math.floor(total / 12), nm = total - ny * 12 + 1;
    return utc(ny, nm - 1, Math.min(d, dim(ny, nm))) / DAY;
  }

  /** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return utc(y, month - 1, day) / DAY;
  }

  /** Feriados nacionais do ano: [{ n, nome }]. Carnaval e Corpus Christi são ponto facultativo. */
  function holidays(y) {
    const fix = (m, d, nome) => ({ n: utc(y, m - 1, d) / DAY, nome });
    const list = [
      fix(1, 1, 'Confraternização Universal'),
      { n: easter(y) - 2, nome: 'Sexta-feira Santa' },
      fix(4, 21, 'Tiradentes'),
      fix(5, 1, 'Dia do Trabalho'),
      fix(9, 7, 'Independência do Brasil'),
      fix(10, 12, 'Nossa Senhora Aparecida'),
      fix(11, 2, 'Finados'),
      fix(11, 15, 'Proclamação da República'),
      fix(12, 25, 'Natal')
    ];
    if (y >= 2024) list.push(fix(11, 20, 'Dia Nacional de Zumbi e da Consciência Negra'));
    return list.sort((a, b) => a.n - b.n);
  }

  /**
   * Dias úteis entre as datas: exclui o dia inicial e inclui o final (como se contam prazos),
   * segunda a sexta. Com feriados = true, desconta também os feriados nacionais em dia de semana.
   */
  function businessDays(a, b, withHolidays) {
    if (b < a) { const t = a; a = b; b = t; }
    const total = b - a;
    const full = Math.floor(total / 7);
    let count = full * 5;
    for (let n = a + 1 + full * 7; n <= b; n++) { const w = weekday(n); if (w !== 0 && w !== 6) count++; }
    const hol = [];
    if (withHolidays) {
      const [y1] = ymd(a + 1), [y2] = ymd(b);
      for (let y = y1; y <= y2; y++) {
        holidays(y).forEach(h => {
          const w = weekday(h.n);
          if (h.n > a && h.n <= b && w !== 0 && w !== 6) hol.push({ data: iso(h.n), nome: h.nome });
        });
      }
      count -= hol.length;
    }
    return { dias: count, feriados: hol };
  }

  /** Diferença entre duas datas ISO. */
  function diff(isoA, isoB, withHolidays) {
    let a = parse(isoA), b = parse(isoB);
    const swapped = b < a;
    if (swapped) { const t = a; a = b; b = t; }
    const [ya, ma] = ymd(a), [yb, mb] = ymd(b);
    let months = (yb - ya) * 12 + (mb - ma);
    if (addMonths(a, months) > b) months--;
    const dias = b - addMonths(a, months);
    const total = b - a;
    const bd = businessDays(a, b, withHolidays);
    return {
      anos: Math.floor(months / 12), meses: months % 12, dias, total,
      semanas: Math.floor(total / 7), restoSemanas: total % 7,
      uteis: bd.dias, feriados: bd.feriados, invertido: swapped
    };
  }

  /** Soma (sinal = 1) ou subtrai (sinal = -1) anos, meses e dias de uma data ISO. */
  function add(isoA, sinal, anos, meses, dias) {
    const s = sinal < 0 ? -1 : 1;
    const nums = [anos, meses, dias].map(v => Number(v) || 0);
    if (nums.some(v => v < 0 || !Number.isInteger(v) || v > 100000)) throw 'use números inteiros positivos';
    let n = parse(isoA);
    n = addMonths(n, s * (nums[0] * 12 + nums[1]));
    n += s * nums[2];
    if (n < parse('0001-01-01') || n > parse('9999-12-31')) throw 'data fora do calendário';
    return iso(n);
  }

  const WEEK = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  /** "2026-12-14" → "segunda-feira, 14 de dezembro de 2026". */
  function longDate(isoA) {
    const n = parse(isoA);
    const [y, m, d] = ymd(n);
    return `${WEEK[weekday(n)]}, ${d} de ${MONTHS[m - 1]} de ${y}`;
  }
  const plural = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;

  /** "31 anos; 10 meses; 6 dias" (só as partes que não são zero), como no Windows. */
  function ymdText(r) {
    const parts = [];
    if (r.anos) parts.push(plural(r.anos, 'ano', 'anos'));
    if (r.meses) parts.push(plural(r.meses, 'mês', 'meses'));
    if (r.dias || !parts.length) parts.push(plural(r.dias, 'dia', 'dias'));
    return parts.join('; ');
  }

  const api = Object.freeze({ parse, iso, addMonths, easter, holidays, businessDays, diff, add, longDate, ymdText, plural, weekday });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalcDates = api;
})(typeof self !== 'undefined' ? self : this);
