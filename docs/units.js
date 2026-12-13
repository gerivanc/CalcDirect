/*
 * CalcDirect — unidades de medida (dados e conversões).
 * Organizado como o roteiro de estudo: 8 grandezas, a unidade-padrão do SI de cada uma
 * e as relações usadas na conversão. Funciona no navegador (window.CalcUnits)
 * e no Node (module.exports) para os testes. Não usa eval nem new Function.
 */
(function (root) {
  'use strict';

  const NA = 6.02214076e23; // constante de Avogadro (valor exato no SI desde 2019)

  // f = quantas unidades-base cabem em 1 unidade (valor de 1 unidade na unidade-base)
  const CATS = [
    {
      id: 'massa', nome: 'Massa', icone: '⚖️', base: 'kg',
      intro: 'A massa diz quanta matéria um corpo tem. No dia a dia ela aparece na balança da feira, na receita e no peso da encomenda.',
      unidades: [
        { id: 't', nome: 'Tonelada', f: 1000 },
        { id: 'kg', nome: 'Quilograma', f: 1, si: true },
        { id: 'g', nome: 'Grama', f: 1e-3 },
        { id: 'mg', nome: 'Miligrama', f: 1e-6 }
      ],
      relacoes: ['1 t = 1.000 kg', '1 kg = 1.000 g', '1 g = 1.000 mg'],
      dica: 'Cada degrau da escada t → kg → g → mg vale 1.000 vezes: para descer, multiplique por 1.000; para subir, divida.',
      exemplos: [[2.5, 'kg', 'g'], [4, 'mg', 'kg']]
    },
    {
      id: 'volume', nome: 'Volume', icone: '🧪', base: 'L',
      intro: 'O volume mede o espaço que algo ocupa, como a água da caixa, o refrigerante da garrafa ou o remédio da seringa.',
      unidades: [
        { id: 'm3', nome: 'Metro cúbico', s: 'm³', f: 1000, si: true },
        { id: 'L', nome: 'Litro', f: 1 },
        { id: 'dm3', nome: 'Decímetro cúbico', s: 'dm³', f: 1 },
        { id: 'mL', nome: 'Mililitro', f: 1e-3 },
        { id: 'cm3', nome: 'Centímetro cúbico', s: 'cm³', f: 1e-3 }
      ],
      relacoes: ['1 m³ = 1.000 L', '1 L = 1 dm³', '1 L = 1.000 mL', '1 dm³ = 1.000 cm³', '1 cm³ = 1 mL'],
      dica: 'Litro e decímetro cúbico são a mesma coisa, assim como mililitro e centímetro cúbico. Do m³ ao mL a diferença é de 1.000.000 de vezes.',
      exemplos: [[4.5, 'm3', 'dm3'], [300, 'cm3', 'L']]
    },
    {
      id: 'pressao', nome: 'Pressão', icone: '💨', base: 'Pa',
      intro: 'A pressão é uma força distribuída sobre uma área: a do ar que respiramos, a do pneu calibrado ou a medida no aparelho de pressão.',
      unidades: [
        { id: 'atm', nome: 'Atmosfera', f: 101325 },
        { id: 'mmHg', nome: 'Milímetro de mercúrio', f: 101325 / 760 },
        { id: 'cmHg', nome: 'Centímetro de mercúrio', f: 101325 / 76 },
        { id: 'Pa', nome: 'Pascal', f: 1, si: true },
        { id: 'kPa', nome: 'Quilopascal', f: 1000 }
      ],
      relacoes: ['1 atm = 101,325 kPa', '1 atm = 101.325 Pa', '1 atm = 760 mmHg', '1 atm = 76 cmHg'],
      dica: 'Partir da atmosfera facilita: converta primeiro para atm e depois para a unidade desejada.',
      exemplos: [[2, 'atm', 'kPa'], [200, 'mmHg', 'cmHg'], [500, 'cmHg', 'kPa']]
    },
    {
      id: 'temperatura', nome: 'Temperatura', icone: '🌡️', base: 'K', escala: true,
      intro: 'A temperatura indica o quanto algo está quente ou frio. O Brasil usa graus Celsius, os Estados Unidos usam Fahrenheit e a ciência usa o kelvin.',
      unidades: [
        { id: 'C', nome: 'Grau Celsius', s: '°C' },
        { id: 'F', nome: 'Grau Fahrenheit', s: '°F' },
        { id: 'K', nome: 'Kelvin', s: 'K', si: true }
      ],
      relacoes: ['K = °C + 273,15', '°C ÷ 5 = (°F − 32) ÷ 9', '°F = °C × 9 ÷ 5 + 32'],
      dica: 'Aqui não há fator fixo: cada escala começa num ponto diferente, por isso a conversão usa fórmulas. Na escola é comum arredondar 273,15 para 273.',
      exemplos: [[45, 'C', 'F'], [200, 'K', 'C']]
    },
    {
      id: 'comprimento', nome: 'Comprimento', icone: '📏', base: 'm',
      intro: 'O comprimento mede distâncias: a altura de uma pessoa, o tamanho de um cômodo ou o caminho até a cidade vizinha.',
      unidades: [
        { id: 'km', nome: 'Quilômetro', f: 1000 },
        { id: 'm', nome: 'Metro', f: 1, si: true },
        { id: 'dm', nome: 'Decímetro', f: 0.1 },
        { id: 'cm', nome: 'Centímetro', f: 0.01 },
        { id: 'mm', nome: 'Milímetro', f: 0.001 }
      ],
      relacoes: ['1 km = 1.000 m', '1 m = 100 cm', '1 dm = 10 cm', '1 cm = 10 mm'],
      dica: 'Entre metro, decímetro, centímetro e milímetro cada passo vale 10 vezes; do metro ao quilômetro o salto é de 1.000.',
      exemplos: [[5, 'km', 'dm'], [500, 'mm', 'cm']]
    },
    {
      id: 'energia', nome: 'Energia (calor)', icone: '🔥', base: 'J',
      intro: 'O calor é energia passando de um corpo para outro. Ele aparece no rótulo dos alimentos (em kcal) e nos problemas de física e química (em joules).',
      unidades: [
        { id: 'J', nome: 'Joule', f: 1, si: true },
        { id: 'kJ', nome: 'Quilojoule', f: 1000 },
        { id: 'cal', nome: 'Caloria', f: 4.184 },
        { id: 'kcal', nome: 'Quilocaloria', f: 4184 }
      ],
      relacoes: ['1 cal = 4,184 J', '1 kcal = 4,184 kJ', '1 kJ = 1.000 J', '1 kcal = 1.000 cal'],
      dica: 'Muitos livros arredondam 1 cal para 4,18 J. A CalcDirect usa 4,184 J, o valor da caloria termoquímica.',
      exemplos: [[2600, 'kcal', 'kJ']]
    },
    {
      id: 'tempo', nome: 'Tempo', icone: '⏱️', base: 's',
      intro: 'O tempo mede a duração das coisas: o cozimento do feijão, a aula, a viagem. Aqui as unidades não andam de 10 em 10, e sim de 60 em 60.',
      unidades: [
        { id: 'h', nome: 'Hora', f: 3600 },
        { id: 'min', nome: 'Minuto', f: 60 },
        { id: 's', nome: 'Segundo', f: 1, si: true }
      ],
      relacoes: ['1 h = 60 min', '1 min = 60 s', '1 h = 3.600 s'],
      dica: 'Da hora para o segundo são dois degraus de 60: 60 × 60 = 3.600.',
      exemplos: [[6, 'h', 's'], [600, 's', 'min']]
    },
    {
      id: 'mol', nome: 'Mol (quantidade de matéria)', curto: 'Mol', icone: '⚛️', base: 'mol',
      intro: 'O mol conta partículas, como a dúzia conta ovos. Um mol de qualquer substância tem sempre o mesmo número de entidades (átomos, íons, elétrons, nêutrons ou moléculas): a constante de Avogadro.',
      unidades: [
        { id: 'mol', nome: 'Mol', f: 1, si: true },
        { id: 'ent', nome: 'Entidades (átomos, íons, elétrons, nêutrons, moléculas)', s: 'entidades', f: 1 / NA }
      ],
      relacoes: ['1 mol = 6,02214076 × 10²³ entidades', 'nº de entidades = mol × 6,02214076 × 10²³'],
      dica: 'Muitos livros arredondam a constante para 6,02 × 10²³. Para contar átomos de uma molécula, multiplique pelo número de átomos da fórmula: 1 mol de H₂O tem 3 × 6,02 × 10²³ átomos (2 de hidrogênio e 1 de oxigênio).',
      exemplos: [[1, 'mol', 'ent'], [3.011e23, 'ent', 'mol']]
    }
  ];

  const byId = id => CATS.find(c => c.id === id);
  const unit = (cat, id) => {
    const u = cat.unidades.find(x => x.id === id);
    if (!u) throw 'unidade desconhecida';
    return u;
  };
  const sym = u => u.s || u.id;

  // Temperatura: tudo passa por kelvin
  const toK = { C: v => v + 273.15, F: v => (v - 32) * 5 / 9 + 273.15, K: v => v };
  const fromK = { C: v => v - 273.15, F: v => (v - 273.15) * 9 / 5 + 32, K: v => v };

  /** Converte `v` da unidade `de` para a unidade `para` dentro da grandeza `catId`. */
  function convert(catId, v, de, para) {
    const cat = byId(catId);
    if (!cat) throw 'grandeza desconhecida';
    if (typeof v !== 'number' || !isFinite(v)) throw 'valor inválido';
    unit(cat, de); unit(cat, para);
    if (cat.escala) {
      const k = toK[de](v);
      if (k < -1e-9) throw 'abaixo do zero absoluto';
      return fromK[para](k);
    }
    // limpa o ruído do ponto flutuante (ex.: 0,30000000000000004)
    return Number((v * unit(cat, de).f / unit(cat, para).f).toPrecision(15));
  }

  /** Lê um número digitado no padrão brasileiro: "2,5", "1.250,75", "-40", "6,02E23". */
  function parse(txt) {
    let s = String(txt == null ? '' : txt).trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[eE]/, 'E');
    if (!s) throw 'vazio';
    if (s.includes(',')) s = s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    if (!/^-?(\d+\.?\d*|\.\d+)(E[-+]?\d+)?$/.test(s)) throw 'número inválido';
    return parseFloat(s.replace('E', 'e'));
  }

  const api = Object.freeze({ CATS, NA, byId, unit, sym, convert, parse });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalcUnits = api;
})(typeof self !== 'undefined' ? self : this);
