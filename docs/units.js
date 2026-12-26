/*
 * CalcDirect — unidades de medida (dados e conversões).
 * Organizado como o roteiro de estudo: 14 grandezas (as 8 do roteiro, as demais da
 * Calculadora do Windows e força e momento, para estruturas), a unidade-padrão do SI de cada uma e as relações usadas na conversão. Funciona no navegador (window.CalcUnits)
 * e no Node (module.exports) para os testes. Não usa eval nem new Function.
 */
(function (root) {
  'use strict';

  const NA = 6.02214076e23; // constante de Avogadro (valor exato no SI desde 2019)

  // f = valor de 1 unidade na unidade-base da grandeza (multiplica para ir à base)
  // Fatores exatos sempre que a definição oficial é exata (polegada, libra, galão, caloria termoquímica…).
  const IN = 0.0254, FT = 0.3048, YD = 0.9144, MI = 1609.344, LB = 0.45359237;
  const G = 9.80665; // gravidade padrão (m/s², exata por definição)
  const GAL_US = 3.785411784, GAL_UK = 4.54609, BTU = 1055.05585262, LBF = 4.4482216152605;

  // Dados: prefixos decimais (k = 1.000, como na Calculadora do Windows) e binários (Ki = 1.024)
  const DATA = [{ id: 'bit', nome: 'Bit', s: 'bit', f: 1 / 8 }, { id: 'nib', nome: 'Nibble', s: 'nibble', f: 0.5 }, { id: 'B', nome: 'Byte', f: 1 }];
  [['k', 'K', 'quilo', 'kibi'], ['M', 'M', 'mega', 'mebi'], ['G', 'G', 'giga', 'gibi'], ['T', 'T', 'tera', 'tebi'],
   ['P', 'P', 'peta', 'pebi'], ['E', 'E', 'exa', 'exbi'], ['Z', 'Z', 'zetta', 'zebi'], ['Y', 'Y', 'yotta', 'yobi']].forEach(([d, b, nd, nb], i) => {
    const dec = Math.pow(1000, i + 1), bin = Math.pow(1024, i + 1);
    const cap = t => t[0].toUpperCase() + t.slice(1);
    DATA.push(
      { id: d + 'bit', nome: cap(nd) + 'bit', s: d + 'bit', f: dec / 8 },
      { id: b + 'ibit', nome: cap(nb) + 'bit', s: b + 'ibit', f: bin / 8 },
      { id: (d === 'k' ? 'K' : d) + 'B', nome: cap(nd) + 'byte', s: (d === 'k' ? 'KB' : d + 'B'), f: dec },
      { id: b + 'iB', nome: cap(nb) + 'byte', s: b + 'iB', f: bin }
    );
  });

  const CATS = [
    {
      id: 'massa', nome: 'Massa', icone: '⚖️', base: 'kg',
      intro: 'A massa diz quanta matéria um corpo tem. No dia a dia ela aparece na balança da feira, na receita e no peso da encomenda. A lista traz também as unidades inglesas e americanas que aparecem em rótulos importados e em joias.',
      unidades: [
        { id: 't', nome: 'Tonelada (métrica)', f: 1000 },
        { id: 'kg', nome: 'Quilograma', f: 1, si: true },
        { id: 'hg', nome: 'Hectograma', f: 0.1 },
        { id: 'dag', nome: 'Decagrama', f: 0.01 },
        { id: 'g', nome: 'Grama', f: 1e-3 },
        { id: 'dg', nome: 'Decigrama', f: 1e-4 },
        { id: 'cg', nome: 'Centigrama', f: 1e-5 },
        { id: 'mg', nome: 'Miligrama', f: 1e-6 },
        { id: 'ct', nome: 'Quilate (joias)', s: 'ct', f: 2e-4 },
        { id: 'lb', nome: 'Libra', f: LB },
        { id: 'oz', nome: 'Onça', f: LB / 16 },
        { id: 'st', nome: 'Stone', f: LB * 14 },
        { id: 'tUS', nome: 'Tonelada curta (EUA)', s: 'ton (EUA)', f: LB * 2000 },
        { id: 'tUK', nome: 'Tonelada longa (RU)', s: 'ton (RU)', f: LB * 2240 }
      ],
      relacoes: ['1 t = 1.000 kg', '1 kg = 1.000 g', '1 g = 1.000 mg', '1 ct = 0,2 g', '1 lb = 453,59237 g', '1 lb = 16 oz', '1 st = 14 lb'],
      dica: 'Cada degrau da escada t → kg → g → mg vale 1.000 vezes: para descer, multiplique por 1.000; para subir, divida. Entre kg, hg, dag, g, dg, cg e mg cada passo vale 10.',
      exemplos: [[2.5, 'kg', 'g'], [4, 'mg', 'kg'], [10, 'lb', 'kg']]
    },
    {
      id: 'volume', nome: 'Volume', icone: '🧪', base: 'L',
      intro: 'O volume mede o espaço que algo ocupa, como a água da caixa, o refrigerante da garrafa ou o remédio da seringa. Também estão aqui as medidas de cozinha e as unidades americanas e inglesas, que não são iguais entre si.',
      unidades: [
        { id: 'm3', nome: 'Metro cúbico', s: 'm³', f: 1000, si: true },
        { id: 'L', nome: 'Litro', f: 1 },
        { id: 'dm3', nome: 'Decímetro cúbico', s: 'dm³', f: 1 },
        { id: 'mL', nome: 'Mililitro', f: 1e-3 },
        { id: 'cm3', nome: 'Centímetro cúbico', s: 'cm³', f: 1e-3 },
        { id: 'xicBR', nome: 'Xícara (padrão BR, 240 mL)', s: 'xícara (BR)', f: 0.24 },
        { id: 'csBR', nome: 'Colher de sopa (padrão BR, 15 mL)', s: 'c. sopa (BR)', f: 0.015 },
        { id: 'ccBR', nome: 'Colher de chá (padrão BR, 5 mL)', s: 'c. chá (BR)', f: 0.005 },
        { id: 'ccUS', nome: 'Colher de chá (EUA)', s: 'tsp (EUA)', f: GAL_US / 768 },
        { id: 'csUS', nome: 'Colher de sopa (EUA)', s: 'tbsp (EUA)', f: GAL_US / 256 },
        { id: 'flozUS', nome: 'Onça fluida (EUA)', s: 'fl oz (EUA)', f: GAL_US / 128 },
        { id: 'xicUS', nome: 'Xícara (EUA)', s: 'cup (EUA)', f: GAL_US / 16 },
        { id: 'ptUS', nome: 'Pint (EUA)', s: 'pt (EUA)', f: GAL_US / 8 },
        { id: 'qtUS', nome: 'Quart (EUA)', s: 'qt (EUA)', f: GAL_US / 4 },
        { id: 'galUS', nome: 'Galão (EUA)', s: 'gal (EUA)', f: GAL_US },
        { id: 'in3', nome: 'Polegada cúbica', s: 'in³', f: Math.pow(IN, 3) * 1000 },
        { id: 'ft3', nome: 'Pé cúbico', s: 'ft³', f: Math.pow(FT, 3) * 1000 },
        { id: 'yd3', nome: 'Jarda cúbica', s: 'yd³', f: Math.pow(YD, 3) * 1000 },
        { id: 'ccUK', nome: 'Colher de chá (RU)', s: 'tsp (RU)', f: GAL_UK / 768 },
        { id: 'csUK', nome: 'Colher de sopa (RU)', s: 'tbsp (RU)', f: GAL_UK / 256 },
        { id: 'flozUK', nome: 'Onça fluida (RU)', s: 'fl oz (RU)', f: GAL_UK / 160 },
        { id: 'ptUK', nome: 'Pint (RU)', s: 'pt (RU)', f: GAL_UK / 8 },
        { id: 'qtUK', nome: 'Quart (RU)', s: 'qt (RU)', f: GAL_UK / 4 },
        { id: 'galUK', nome: 'Galão (RU)', s: 'gal (RU)', f: GAL_UK },
        { id: 'bbl', nome: 'Barril de petróleo', s: 'bbl', f: GAL_US * 42 }
      ],
      relacoes: ['1 m³ = 1.000 L', '1 L = 1 dm³', '1 L = 1.000 mL', '1 dm³ = 1.000 cm³', '1 cm³ = 1 mL', '1 gal (EUA) = 3,785411784 L', '1 gal (RU) = 4,54609 L'],
      dica: 'Litro e decímetro cúbico são a mesma coisa, assim como mililitro e centímetro cúbico. Atenção às medidas estrangeiras: o galão inglês é cerca de 20% maior que o americano.',
      exemplos: [[4.5, 'm3', 'dm3'], [300, 'cm3', 'L'], [2, 'xicBR', 'mL']]
    },
    {
      id: 'pressao', nome: 'Pressão', icone: '💨', base: 'Pa',
      intro: 'A pressão é uma força distribuída sobre uma área: a do ar que respiramos, a do pneu calibrado (em psi ou libras) ou a medida no aparelho de pressão (em mmHg).',
      unidades: [
        { id: 'atm', nome: 'Atmosfera', f: 101325 },
        { id: 'bar', nome: 'Bar', f: 1e5 },
        { id: 'mbar', nome: 'Milibar', f: 100 },
        { id: 'mmHg', nome: 'Milímetro de mercúrio', f: 101325 / 760 },
        { id: 'cmHg', nome: 'Centímetro de mercúrio', f: 101325 / 76 },
        { id: 'Pa', nome: 'Pascal', f: 1, si: true },
        { id: 'hPa', nome: 'Hectopascal', f: 100 },
        { id: 'kPa', nome: 'Quilopascal', f: 1000 },
        { id: 'MPa', nome: 'Megapascal', f: 1e6 },
        { id: 'psi', nome: 'Libra por polegada quadrada (libra do pneu)', s: 'psi', f: LBF / (IN * IN) },
        { id: 'kgfcm2', nome: 'Quilograma-força por centímetro quadrado', s: 'kgf/cm²', f: 98066.5 },
        { id: 'mca', nome: 'Metro de coluna d’água', s: 'mca', f: 9806.65 }
      ],
      relacoes: ['1 atm = 101,325 kPa', '1 atm = 101.325 Pa', '1 atm = 760 mmHg', '1 atm = 76 cmHg', '1 bar = 100 kPa', '1 psi ≈ 6,895 kPa', '1 kgf/cm² = 98,0665 kPa'],
      dica: 'Partir da atmosfera facilita: converta primeiro para atm e depois para a unidade desejada. No posto, a “libra” do calibrador é o psi: 32 psi ≈ 2,2 bar.',
      exemplos: [[2, 'atm', 'kPa'], [200, 'mmHg', 'cmHg'], [32, 'psi', 'bar']]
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
      intro: 'O comprimento mede distâncias: a altura de uma pessoa, o tamanho de um cômodo ou o caminho até a cidade vizinha. Inclui as medidas da ciência (mícron e nanômetro) e as inglesas, como a polegada da tela da TV.',
      unidades: [
        { id: 'km', nome: 'Quilômetro', f: 1000 },
        { id: 'hm', nome: 'Hectômetro', f: 100 },
        { id: 'dam', nome: 'Decâmetro', f: 10 },
        { id: 'm', nome: 'Metro', f: 1, si: true },
        { id: 'dm', nome: 'Decímetro', f: 0.1 },
        { id: 'cm', nome: 'Centímetro', f: 0.01 },
        { id: 'mm', nome: 'Milímetro', f: 0.001 },
        { id: 'um', nome: 'Micrômetro (mícron)', s: 'µm', f: 1e-6 },
        { id: 'nm', nome: 'Nanômetro', f: 1e-9 },
        { id: 'in', nome: 'Polegada', f: IN },
        { id: 'ft', nome: 'Pé', f: FT },
        { id: 'yd', nome: 'Jarda', f: YD },
        { id: 'mi', nome: 'Milha', f: MI },
        { id: 'nmi', nome: 'Milha náutica', s: 'mn', f: 1852 }
      ],
      relacoes: ['1 km = 1.000 m', '1 m = 100 cm', '1 dm = 10 cm', '1 cm = 10 mm', '1 in = 2,54 cm', '1 ft = 30,48 cm', '1 mi = 1,609344 km'],
      dica: 'Entre metro, decímetro, centímetro e milímetro cada passo vale 10 vezes; do metro ao quilômetro o salto é de 1.000. Uma TV de 50 polegadas tem 127 cm de diagonal.',
      exemplos: [[5, 'km', 'dm'], [500, 'mm', 'cm'], [50, 'in', 'cm']]
    },
    {
      id: 'energia', nome: 'Energia (calor)', icone: '🔥', base: 'J',
      intro: 'O calor é energia passando de um corpo para outro. Ele aparece no rótulo dos alimentos (em kcal), na conta de luz (em kWh), no ar-condicionado (em BTU) e nos problemas de física e química (em joules).',
      unidades: [
        { id: 'J', nome: 'Joule', f: 1, si: true },
        { id: 'kJ', nome: 'Quilojoule', f: 1000 },
        { id: 'cal', nome: 'Caloria (termoquímica)', s: 'cal', f: 4.184 },
        { id: 'kcal', nome: 'Quilocaloria (caloria alimentar)', s: 'kcal', f: 4184 },
        { id: 'Wh', nome: 'Watt-hora', f: 3600 },
        { id: 'kWh', nome: 'Quilowatt-hora (conta de luz)', s: 'kWh', f: 3.6e6 },
        { id: 'BTU', nome: 'Unidade térmica britânica', s: 'BTU', f: BTU },
        { id: 'ftlbf', nome: 'Pé-libra', s: 'ft·lbf', f: FT * LBF },
        { id: 'eV', nome: 'Elétron-volt', f: 1.602176634e-19 }
      ],
      relacoes: ['1 cal = 4,184 J', '1 kcal = 4,184 kJ', '1 kJ = 1.000 J', '1 kcal = 1.000 cal', '1 kWh = 3.600 kJ', '1 BTU ≈ 1,055 kJ'],
      dica: 'Muitos livros arredondam 1 cal para 4,18 J. A CalcDirect usa 4,184 J, o valor da caloria termoquímica. A “caloria” do rótulo do alimento é, na verdade, a quilocaloria.',
      exemplos: [[2600, 'kcal', 'kJ'], [1, 'kWh', 'kcal']]
    },
    {
      id: 'tempo', nome: 'Tempo', icone: '⏱️', base: 's',
      intro: 'O tempo mede a duração das coisas: o cozimento do feijão, a aula, a viagem. Aqui as unidades não andam de 10 em 10, e sim de 60 em 60 (e de 24, de 7 e de 365).',
      unidades: [
        { id: 'ano', nome: 'Ano (365 dias)', s: 'ano', f: 31536000 },
        { id: 'sem', nome: 'Semana', s: 'semana', f: 604800 },
        { id: 'dia', nome: 'Dia', s: 'dia', f: 86400 },
        { id: 'h', nome: 'Hora', f: 3600 },
        { id: 'min', nome: 'Minuto', f: 60 },
        { id: 's', nome: 'Segundo', f: 1, si: true },
        { id: 'ms', nome: 'Milissegundo', f: 1e-3 },
        { id: 'us', nome: 'Microssegundo', s: 'µs', f: 1e-6 }
      ],
      relacoes: ['1 h = 60 min', '1 min = 60 s', '1 h = 3.600 s', '1 dia = 24 h', '1 semana = 7 dias', '1 ano = 365 dias'],
      dica: 'Da hora para o segundo são dois degraus de 60: 60 × 60 = 3.600. O ano aqui tem 365 dias (sem contar o bissexto), como na Calculadora do Windows.',
      exemplos: [[6, 'h', 's'], [600, 's', 'min'], [2, 'sem', 'h']]
    },
    {
      id: 'mol', nome: 'Mol (quantidade de matéria)', curto: 'Mol', icone: '⚛️', base: 'mol',
      intro: 'O mol conta partículas, como a dúzia conta ovos. Um mol de qualquer substância tem sempre o mesmo número de entidades (átomos, íons, elétrons, nêutrons ou moléculas): a constante de Avogadro.',
      unidades: [
        { id: 'kmol', nome: 'Quilomol', f: 1000 },
        { id: 'mol', nome: 'Mol', f: 1, si: true },
        { id: 'mmol', nome: 'Milimol', f: 1e-3 },
        { id: 'umol', nome: 'Micromol', s: 'µmol', f: 1e-6 },
        { id: 'nmol', nome: 'Nanomol', f: 1e-9 },
        { id: 'ent', nome: 'Entidades (átomos, íons, elétrons, nêutrons, moléculas)', s: 'entidades', f: 1 / NA }
      ],
      relacoes: ['1 mol = 6,02214076 × 10²³ entidades', 'nº de entidades = mol × 6,02214076 × 10²³', '1 mol = 1.000 mmol', '1 kmol = 1.000 mol'],
      dica: 'Muitos livros arredondam a constante para 6,02 × 10²³. Para contar átomos de uma molécula, multiplique pelo número de átomos da fórmula: 1 mol de H₂O tem 3 × 6,02 × 10²³ átomos (2 de hidrogênio e 1 de oxigênio).',
      exemplos: [[1, 'mol', 'ent'], [3.011e23, 'ent', 'mol']]
    },
    {
      id: 'area', nome: 'Área', icone: '📐', base: 'm²',
      intro: 'A área mede o tamanho de uma superfície: o piso da casa, o terreno, a lavoura. No campo brasileiro ainda se usa o alqueire, que muda de tamanho conforme a região.',
      unidades: [
        { id: 'mm2', nome: 'Milímetro quadrado', s: 'mm²', f: 1e-6 },
        { id: 'cm2', nome: 'Centímetro quadrado', s: 'cm²', f: 1e-4 },
        { id: 'm2', nome: 'Metro quadrado', s: 'm²', f: 1, si: true },
        { id: 'a', nome: 'Are', s: 'a', f: 100 },
        { id: 'ha', nome: 'Hectare', f: 1e4 },
        { id: 'km2', nome: 'Quilômetro quadrado', s: 'km²', f: 1e6 },
        { id: 'in2', nome: 'Polegada quadrada', s: 'in²', f: IN * IN },
        { id: 'ft2', nome: 'Pé quadrado', s: 'ft²', f: FT * FT },
        { id: 'yd2', nome: 'Jarda quadrada', s: 'yd²', f: YD * YD },
        { id: 'ac', nome: 'Acre', s: 'ac', f: 4046.8564224 },
        { id: 'mi2', nome: 'Milha quadrada', s: 'mi²', f: MI * MI },
        { id: 'alqSP', nome: 'Alqueire paulista (24.200 m²)', s: 'alq. paulista', f: 24200 },
        { id: 'alqGO', nome: 'Alqueire goiano/mineiro (48.400 m²)', s: 'alq. goiano', f: 48400 }
      ],
      relacoes: ['1 m² = 10.000 cm²', '1 ha = 10.000 m²', '1 km² = 100 ha', '1 alqueire paulista = 2,42 ha', '1 alqueire goiano = 4,84 ha', '1 ac ≈ 0,4047 ha'],
      dica: 'Na área, cada degrau do metro vale o quadrado do comprimento: se 1 m = 100 cm, então 1 m² = 100 × 100 = 10.000 cm². Confira sempre qual alqueire a escritura usa.',
      exemplos: [[3, 'ha', 'm2'], [10, 'alqGO', 'ha']]
    },
    {
      id: 'velocidade', nome: 'Velocidade', icone: '🚗', base: 'm/s',
      intro: 'A velocidade diz quanta distância se percorre num certo tempo: o carro na estrada (km/h), o vento na previsão do tempo, o barco (nós) e o avião (Mach).',
      unidades: [
        { id: 'cms', nome: 'Centímetro por segundo', s: 'cm/s', f: 0.01 },
        { id: 'ms', nome: 'Metro por segundo', s: 'm/s', f: 1, si: true },
        { id: 'kmh', nome: 'Quilômetro por hora', s: 'km/h', f: 1 / 3.6 },
        { id: 'fts', nome: 'Pé por segundo', s: 'ft/s', f: FT },
        { id: 'mph', nome: 'Milha por hora', s: 'mph', f: MI / 3600 },
        { id: 'kn', nome: 'Nó', s: 'nó', f: 1852 / 3600 },
        { id: 'mach', nome: 'Mach (som ao nível do mar, 340,3 m/s)', s: 'Mach', f: 340.3 }
      ],
      relacoes: ['1 m/s = 3,6 km/h', '1 km/h ≈ 0,2778 m/s', '1 mph = 1,609344 km/h', '1 nó = 1,852 km/h', 'Mach 1 ≈ 1.225 km/h'],
      dica: 'De m/s para km/h, multiplique por 3,6; de km/h para m/s, divida por 3,6. O Mach depende da temperatura do ar: aqui usamos 340,3 m/s, como a Calculadora do Windows.',
      exemplos: [[100, 'kmh', 'ms'], [20, 'kn', 'kmh']]
    },
    {
      id: 'potencia', nome: 'Potência', icone: '⚡', base: 'W',
      intro: 'A potência mede quanta energia é usada a cada segundo: a lâmpada (W), o chuveiro (kW), o motor do carro (cv) e o ar-condicionado (BTU/h).',
      unidades: [
        { id: 'W', nome: 'Watt', f: 1, si: true },
        { id: 'kW', nome: 'Quilowatt', f: 1000 },
        { id: 'MW', nome: 'Megawatt', f: 1e6 },
        { id: 'cv', nome: 'Cavalo-vapor (motores no Brasil)', s: 'cv', f: 735.49875 },
        { id: 'hp', nome: 'Horsepower (EUA)', s: 'hp', f: 745.69987158227022 },
        { id: 'BTUh', nome: 'BTU por hora (ar-condicionado)', s: 'BTU/h', f: BTU / 3600 },
        { id: 'BTUmin', nome: 'BTU por minuto', s: 'BTU/min', f: BTU / 60 },
        { id: 'ftlbfmin', nome: 'Pé-libra por minuto', s: 'ft·lbf/min', f: FT * LBF / 60 }
      ],
      relacoes: ['1 kW = 1.000 W', '1 cv = 735,49875 W', '1 hp ≈ 745,7 W', '1 cv ≈ 0,986 hp', '12.000 BTU/h ≈ 3,52 kW'],
      dica: 'Cavalo-vapor (cv) e horsepower (hp) não são iguais: o hp é cerca de 1,4% maior. Um ar-condicionado de 9.000 BTU/h entrega uns 2,6 kW de refrigeração, que não é o mesmo que o consumo elétrico dele.',
      exemplos: [[100, 'cv', 'kW'], [12000, 'BTUh', 'W']]
    },
    {
      id: 'dados', nome: 'Dados', icone: '💾', base: 'B', semSI: true,
      intro: 'Dados medem o tamanho de arquivos, memórias e planos de internet. O fabricante usa mil (1 KB = 1.000 bytes) e o sistema muitas vezes usa 1.024 (1 KiB = 1.024 bytes); por isso o pen drive “some” com espaço.',
      unidades: DATA,
      relacoes: ['1 byte = 8 bits', '1 nibble = 4 bits', '1 KB = 1.000 bytes', '1 KiB = 1.024 bytes', '1 GB = 1.000 MB', '1 GiB = 1.024 MiB'],
      dica: 'Velocidade de internet vem em bits (Mbit/s, o “mega” do plano) e arquivos em bytes: divida por 8. Um plano de 300 Mbit/s baixa até 37,5 MB por segundo.',
      exemplos: [[300, 'Mbit', 'MB'], [1, 'TB', 'GiB']]
    },
    {
      id: 'angulo', nome: 'Ângulo', icone: '🧭', base: 'rad',
      intro: 'O ângulo mede a abertura entre duas direções: a curva da estrada, o telhado, a bússola. Na escola usamos graus; na física e na programação, radianos; na topografia, grados.',
      unidades: [
        { id: 'volta', nome: 'Volta completa', s: 'volta', f: 2 * Math.PI },
        { id: 'deg', nome: 'Grau', s: '°', f: Math.PI / 180 },
        { id: 'arcmin', nome: 'Minuto de arco', s: '′', f: Math.PI / 10800 },
        { id: 'arcsec', nome: 'Segundo de arco', s: '″', f: Math.PI / 648000 },
        { id: 'rad', nome: 'Radiano', s: 'rad', f: 1, si: true },
        { id: 'grad', nome: 'Grado', s: 'grad', f: Math.PI / 200 }
      ],
      relacoes: ['1 volta = 360°', '180° = π rad', '1° = 60′', '1′ = 60″', '100 grad = 90°'],
      dica: 'Para passar de graus a radianos, multiplique por π e divida por 180. Os ângulos do modo científico da calculadora usam DEG (graus) ou RAD (radianos).',
      exemplos: [[180, 'deg', 'rad'], [1, 'volta', 'grad']]
    },
    {
      id: 'forca', nome: 'Força e momento', curto: 'Força e momento', icone: '🏗️', base: 'N', grupos: { F: 'Força', M: 'Momento (força × distância)' },
      intro: 'A força empurra, puxa ou sustenta: o peso de um corpo é uma força (massa × gravidade). O momento é a força multiplicada pela distância até o ponto de giro: é o que entorta uma viga em balanço e o que o torquímetro aplica no parafuso. Projetos de estrutura usam kN e kN·m; na obra ainda se fala em kgf e tf. Força só se converte em força, e momento em momento. Os cálculos usam a gravidade padrão, g = 9,80665 m/s².',
      unidades: [
        { id: 'N', nome: 'Newton', g: 'F', f: 1, si: true },
        { id: 'daN', nome: 'Decanewton', g: 'F', f: 10 },
        { id: 'kN', nome: 'Quilonewton', g: 'F', f: 1000 },
        { id: 'MN', nome: 'Meganewton', g: 'F', f: 1e6 },
        { id: 'kgf', nome: 'Quilograma-força', g: 'F', f: G },
        { id: 'tf', nome: 'Tonelada-força', g: 'F', f: G * 1000 },
        { id: 'lbf', nome: 'Libra-força', g: 'F', f: LBF },
        { id: 'kip', nome: 'Kip (1.000 lbf)', s: 'kip', g: 'F', f: LBF * 1000 },
        { id: 'dyn', nome: 'Dina', s: 'dyn', g: 'F', f: 1e-5 },
        { id: 'Nm', nome: 'Newton-metro', s: 'N·m', g: 'M', f: 1, si: true },
        { id: 'kNm', nome: 'Quilonewton-metro', s: 'kN·m', g: 'M', f: 1000 },
        { id: 'MNm', nome: 'Meganewton-metro', s: 'MN·m', g: 'M', f: 1e6 },
        { id: 'kNcm', nome: 'Quilonewton-centímetro', s: 'kN·cm', g: 'M', f: 10 },
        { id: 'kgfm', nome: 'Quilograma-força-metro', s: 'kgf·m', g: 'M', f: G },
        { id: 'kgfcm', nome: 'Quilograma-força-centímetro', s: 'kgf·cm', g: 'M', f: G / 100 },
        { id: 'tfm', nome: 'Tonelada-força-metro', s: 'tf·m', g: 'M', f: G * 1000 },
        { id: 'lbfft', nome: 'Libra-força-pé', s: 'lbf·ft', g: 'M', f: LBF * FT },
        { id: 'lbfin', nome: 'Libra-força-polegada', s: 'lbf·in', g: 'M', f: LBF * IN },
        { id: 'kipft', nome: 'Kip-pé', s: 'kip·ft', g: 'M', f: LBF * 1000 * FT }
      ],
      relacoes: ['1 kN = 1.000 N', '1 kgf = 9,80665 N', '1 kN ≈ 101,97 kgf', '1 tf = 1.000 kgf ≈ 9,81 kN', '1 kN·m = 1.000 N·m = 100 kN·cm', '1 tf·m ≈ 9,81 kN·m', '1 kN·m ≈ 101,97 kgf·m'],
      dica: 'Conta rápida de obra: 1 kN pesa quase 100 kg (101,97 kgf) e 1 tf é quase 10 kN. O momento é a força vezes o braço: 10 kN na ponta de um balanço de 2 m dão 20 kN·m no engaste.',
      exemplos: [[1500, 'kN', 'kgf'], [20, 'kNm', 'tfm'], [5, 'tf', 'kN']]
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
    const ud = unit(cat, de), up = unit(cat, para);
    if (ud.g !== up.g) throw 'tipos diferentes'; // força não vira momento (N ≠ N·m)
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

  const mesmoTipo = (cat, id) => cat.unidades.filter(u => u.g === unit(cat, id).g);
  const api = Object.freeze({ CATS, NA, byId, unit, sym, convert, parse, mesmoTipo });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CalcUnits = api;
})(typeof self !== 'undefined' ? self : this);
