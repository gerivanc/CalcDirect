/*
 * CalcDirect — página de unidades de medida: liga a tela aos dados do units.js.
 * Todos os textos entram com textContent (nunca innerHTML) e todos os eventos são ligados
 * aqui, sem atributos on* no HTML, por causa da CSP. Nada é guardado: a grandeza aberta
 * fica só no endereço da página (#massa, #volume…).
 */
(function (root) {
  'use strict';
  const U = root.CalcUnits;
  const fmt = root.CalcCore.fmt;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  };

  // Valor inicial e unidades de cada grandeza ao abrir a aba
  const START = {
    massa: [1, 'kg', 'g'], volume: [1, 'L', 'mL'], pressao: [1, 'atm', 'kPa'], temperatura: [25, 'C', 'F'],
    comprimento: [1, 'km', 'm'], energia: [1, 'kcal', 'kJ'], tempo: [1, 'h', 'min'], mol: [1, 'mol', 'ent'],
    area: [1, 'ha', 'm2'], velocidade: [100, 'kmh', 'ms'], potencia: [1, 'cv', 'W'], dados: [1, 'GB', 'MB'], angulo: [180, 'deg', 'rad'],
    forca: [1500, 'kN', 'kgf'], aceleracao: [1, 'g0', 'ms2'], 'taxa-dados': [500, 'Mbps', 'MBs'], frequencia: [3600, 'rpm', 'Hz'],
    densidade: [1, 'gcm3', 'kgm3'], vazao: [10, 'Ls', 'm3h'], consumo: [12.5, 'kmL', 'L100'], viscosidade: [1, 'Pas', 'cP'],
    corrente: [1, 'A', 'mA'], tensao: [13.8, 'kV', 'V'], resistencia: [4.7, 'kohm', 'ohm'], carga: [5000, 'mAh', 'Ah'],
    luminosidade: [500, 'lx', 'fc'], concentracao: [0.9, 'pct', 'gL'], radioatividade: [10, 'mCi', 'MBq']
  };

  let cat = U.CATS[0];

  const label = (c, id) => U.sym(U.unit(c, id));
  const num = v => fmt(v, { exato: true }); // conversor: nunca zera valores minúsculos
  const tidy = t => t.replace(/(\d) ([°′″])(?![CF])/g, '$1$2'); // 180°, 30′, 15″ (mas 25 °C)

  /** Linhas da "regra de três" (ou da fórmula, na temperatura) para v de → para. */
  function steps(c, v, de, para) {
    const r = U.convert(c.id, v, de, para);
    const a = label(c, de), b = label(c, para);
    if (c.escala) {
      const linhas = {
        'C>F': [`°F = °C × 9 ÷ 5 + 32`, `°F = ${num(v)} × 9 ÷ 5 + 32`],
        'F>C': [`°C = (°F − 32) × 5 ÷ 9`, `°C = (${num(v)} − 32) × 5 ÷ 9`],
        'C>K': [`K = °C + 273,15`, `K = ${num(v)} + 273,15`],
        'K>C': [`°C = K − 273,15`, `°C = ${num(v)} − 273,15`],
        'F>K': [`K = (°F − 32) × 5 ÷ 9 + 273,15`, `K = (${num(v)} − 32) × 5 ÷ 9 + 273,15`],
        'K>F': [`°F = (K − 273,15) × 9 ÷ 5 + 32`, `°F = (${num(v)} − 273,15) × 9 ÷ 5 + 32`]
      }[de + '>' + para];
      if (!linhas) return [`${num(v)} ${a} = ${num(r)} ${b}`];
      return [...linhas, `${b === 'K' ? 'K' : b} = ${num(r)}`];
    }
    const f = U.convert(c.id, 1, de, para);
    if (!!U.unit(c, de).inv !== !!U.unit(c, para).inv) { // grandezas inversas: km/L ↔ L/100 km
      return [`${b} = ${num(f)} ÷ (${a})`, `x = ${num(f)} ÷ ${num(v)}`, `x = ${num(r)} ${b}`];
    }
    if (f >= 1) {
      return [`1 ${a} ——— ${num(f)} ${b}`, `${num(v)} ${a} ——— x`, `x = ${num(v)} × ${num(f)}`, `x = ${num(r)} ${b}`];
    }
    const inv = U.convert(c.id, 1, para, de);
    return [`1 ${b} ——— ${num(inv)} ${a}`, `x ——— ${num(v)} ${a}`, `x = ${num(v)} ÷ ${num(inv)}`, `x = ${num(r)} ${b}`];
  }

  // Grandezas com mais de um tipo (força e momento, vazão, viscosidade…) agrupam as opções; o "para" mostra só o tipo do "de"
  function fillSelect(sel, chosen, tipo) {
    sel.replaceChildren();
    let grupo = null, alvo = sel;
    cat.unidades.forEach(u => {
      if (tipo !== undefined && u.g !== tipo) return;
      if (cat.grupos && u.g !== grupo) {
        grupo = u.g;
        alvo = el('optgroup');
        alvo.label = cat.grupos[u.g];
        sel.append(alvo);
      }
      const o = el('option', null, `${U.sym(u)} — ${u.nome}`);
      o.value = u.id;
      if (u.id === chosen) o.selected = true;
      alvo.append(o);
    });
  }

  // Mantém o "para" no mesmo tipo do "de" (só muda algo nas grandezas com grupos)
  function syncTo() {
    if (!cat.grupos) return;
    const g = U.unit(cat, $('uFrom').value).g, atual = $('uTo').value;
    const ok = U.mesmoTipo(cat, $('uFrom').value).some(u => u.id === atual);
    const padrao = U.mesmoTipo(cat, $('uFrom').value).find(u => u.id !== $('uFrom').value);
    fillSelect($('uTo'), ok ? atual : padrao.id, g);
  }

  let antes = { de: '', para: '' }; // último par usado, para inverter quando a pessoa repete a unidade

  function calc() {
    antes = { de: $('uFrom').value, para: $('uTo').value };
    const out = $('uOut'), rule = $('uRule'), all = $('uAll');
    rule.replaceChildren();
    all.replaceChildren();
    let v;
    try {
      v = U.parse($('uVal').value);
    } catch (e) {
      out.textContent = 'Digite um número, como 2,5 ou 1.250';
      out.classList.add('err');
      return;
    }
    const de = $('uFrom').value, para = $('uTo').value;
    try {
      const r = U.convert(cat.id, v, de, para);
      out.classList.remove('err');
      out.textContent = tidy(`${num(v)} ${label(cat, de)} = ${num(r)} ${label(cat, para)}`);
      steps(cat, v, de, para).forEach(l => rule.append(el('div', null, tidy(l))));
      U.mesmoTipo(cat, de).forEach(u => {
        const tr = el('tr');
        if (u.id === de) tr.className = 'here';
        let val = '—'; // 0 km/L não tem inverso em L/100 km
        try { val = tidy(`${num(U.convert(cat.id, v, de, u.id))} ${U.sym(u)}`); } catch (e) { /* sem valor nesta unidade */ }
        tr.append(el('th', null, u.nome), el('td', null, val));
        all.append(tr);
      });
    } catch (e) {
      out.textContent = e === 'abaixo do zero absoluto' ? 'Abaixo do zero absoluto (0 K = −273,15 °C): essa temperatura não existe.' : e === 'sem inverso' ? 'Digite um valor diferente de zero: esta conversão divide por ele.' : 'Não foi possível converter.';
      out.classList.add('err');
      return;
    }
    // Mol: átomos de uma molécula, quando a pessoa informa quantos átomos a fórmula tem
    const extra = $('uAtoms');
    extra.textContent = '';
    if (cat.id === 'mol') {
      let n;
      try { n = U.parse($('uPer').value); } catch (e) { n = 0; }
      if (n > 0 && Number.isInteger(n)) {
        const mol = U.convert('mol', v, de, 'mol');
        extra.textContent = `Com ${num(n)} átomo${n > 1 ? 's' : ''} por molécula: ${num(mol * U.NA * n)} átomos no total.`;
      }
    }
  }

  function learn() {
    $('uLearnT').textContent = `Conheça as unidades de ${cat.nome.toLowerCase()}`;
    $('uIntro').textContent = cat.intro;
    const list = $('uList');
    list.replaceChildren();
    let grupo = null;
    cat.unidades.forEach(u => {
      const li = el('li');
      if (cat.grupos && u.g !== grupo) {
        grupo = u.g;
        const h = el('li', 'grp');
        h.append(el('b', null, cat.grupos[u.g]));
        list.append(h);
      }
      li.append(el('b', null, U.sym(u)), document.createTextNode(` · ${u.nome}`));
      if (u.si) li.append(el('span', 'si', 'padrão do SI'));
      list.append(li);
    });
    const rel = $('uRel');
    rel.replaceChildren();
    cat.relacoes.forEach(t => rel.append(el('li', null, t)));
    $('uTip').textContent = cat.dica;
    const ex = $('uEx');
    ex.replaceChildren();
    cat.exemplos.forEach(([v, de, para], i) => {
      const box = el('div', 'ex');
      box.append(el('p', 'ex-t', tidy(`Exemplo ${i + 1}: transformar ${num(v)} ${label(cat, de)} em ${label(cat, para)}`)));
      const pre = el('div', 'rule');
      steps(cat, v, de, para).forEach(l => pre.append(el('div', null, tidy(l))));
      box.append(pre);
      ex.append(box);
    });
  }

  function openCat(id, keep) {
    cat = U.byId(id) || U.CATS[0];
    document.querySelectorAll('.cat').forEach(b => b.setAttribute('aria-selected', String(b.dataset.c === cat.id)));
    const [v, de, para] = START[cat.id];
    if (!keep) $('uVal').value = String(v).replace('.', ',');
    fillSelect($('uFrom'), de);
    fillSelect($('uTo'), para, U.unit(cat, de).g);
    $('uConvT').textContent = `Conversão de unidades de ${cat.nome.toLowerCase()}`;
    $('uMol').hidden = cat.id !== 'mol';
    learn();
    calc();
    if (location.hash !== '#' + cat.id) history.replaceState(null, '', '#' + cat.id);
    const b = document.querySelector(`.cat[data-c="${cat.id}"]`);
    if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  // Abas das 28 grandezas, montadas a partir dos dados
  const tabs = $('uCats');
  U.CATS.forEach(c => {
    const b = el('button', 'cat');
    b.type = 'button';
    b.dataset.c = c.id;
    b.setAttribute('role', 'tab');
    b.append(el('span', 'ic', c.icone), el('span', null, c.curto || c.nome));
    b.addEventListener('click', () => openCat(c.id));
    tabs.append(b);
  });

  $('uVal').addEventListener('input', calc);
  $('uPer').addEventListener('input', calc);
  // Escolher em um campo a unidade que já está no outro inverte as duas (evita "2,85 = 2,85")
  $('uFrom').addEventListener('change', () => {
    syncTo();
    if ($('uFrom').value === $('uTo').value) $('uTo').value = antes.de;
    calc();
  });
  $('uTo').addEventListener('change', () => {
    if ($('uTo').value === $('uFrom').value) $('uFrom').value = antes.para;
    calc();
  });
  $('uSwap').addEventListener('click', () => {
    const a = $('uFrom').value;
    $('uFrom').value = $('uTo').value;
    fillSelect($('uTo'), a, U.unit(cat, a).g);
    calc();
  });
  $('uCopy').addEventListener('click', () => {
    const t = $('uOut').textContent;
    if (navigator.clipboard && !$('uOut').classList.contains('err')) {
      navigator.clipboard.writeText(t).then(() => {
        $('uCopy').textContent = 'Copiado!';
        setTimeout(() => { $('uCopy').textContent = 'Copiar resultado'; }, 1500);
      }).catch(() => {});
    }
  });
  window.addEventListener('hashchange', () => openCat(location.hash.slice(1)));

  openCat(location.hash.slice(1));
})(self);
