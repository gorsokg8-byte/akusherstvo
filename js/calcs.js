// Calculators: sperm counts in a stained smear, Goryaev chamber concentration, heat / insemination calendar.
(function () {
  const el = VO.el;
  const num = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : NaN; };
  const f1 = x => (isFinite(x) ? (Math.round(x * 10) / 10).toString().replace('.', ',') : '—');
  const f2 = x => (isFinite(x) ? (Math.round(x * 100) / 100).toString().replace('.', ',') : '—');

  function field(label, input, unit) {
    return el('label', {}, el('span', {}, label, unit ? el('span', { class: 'unit' }, ' ' + unit) : null), input);
  }
  function inp(value, attrs) {
    return el('input', Object.assign({ type: 'number', value: String(value), step: 'any', min: '0' }, attrs || {}));
  }
  function srcLine(srcs, extra) {
    const p = el('p', { class: 'small muted' }, extra || '', ' ');
    srcs.forEach(s => p.append(VO.srcChip(s), ' '));
    return p;
  }

  // ---------- live / pathological forms ----------
  VO.addCalc({
    id: 'smear',
    title: 'Процент живых и патологических спермиев',
    note: 'подсчёт 500 спермиев в окрашенном мазке',
    render(root) {
      const n = inp(500), alive = inp(420), path = inp(60);
      const species = el('select', {}, ['бык', 'баран', 'жеребец', 'хряк'].map(s => el('option', { value: s }, s)));
      const out = el('div', { class: 'outputs' });
      const limits = { 'бык': 18, 'баран': 14, 'жеребец': 20, 'хряк': 20 };
      function calc() {
        const N = num(n.value), L = num(alive.value), P = num(path.value);
        const pl = 100 * L / N, pp = 100 * P / N, lim = limits[species.value];
        out.innerHTML = '';
        out.append(
          el('table', { class: 'res-table' },
            el('tr', {}, el('td', {}, 'Живых (неокрашенных)'), el('td', {}, el('b', {}, f1(pl) + ' %'))),
            el('tr', {}, el('td', {}, 'Мёртвых (окрашенных)'), el('td', {}, f1(100 - pl) + ' %')),
            el('tr', {}, el('td', {}, 'Патологических форм'), el('td', {}, el('b', {}, f1(pp) + ' %'))),
            el('tr', {}, el('td', {}, 'Допустимо (практика), ' + species.value), el('td', {}, 'не более ' + lim + ' %'))),
          el('p', { class: 'big-res ' }, isFinite(pp) ? (pp <= lim ? 'По патологическим формам — норма' : 'Патологических форм больше нормы (тератоспермия)') : ''),
          el('p', { class: 'small' }, 'Формула: X = П · 100 / 500 = П / 5, где П — число патологических (или живых) спермиев среди 500 сосчитанных.'),
          srcLine(['prac:12', 'A:106'], 'Подсчёт и формула —'));
      }
      [n, alive, path, species].forEach(x => x.addEventListener('input', calc));
      root.append(el('div', { class: 'calc' },
        el('div', { class: 'inputs' }, field('Сосчитано спермиев', n), field('Из них живых (неокрашенных)', alive), field('Патологических форм', path), field('Вид', species)),
        out));
      calc();
    },
  });

  // ---------- Goryaev chamber ----------
  VO.addCalc({
    id: 'goryaev',
    title: 'Концентрация спермиев в камере Горяева',
    note: 'по числу спермиев в 5 больших квадратах',
    render(root) {
      const cnt = inp(100), dil = inp(200), vol = inp(5);
      const out = el('div', { class: 'outputs' });
      function calc() {
        const n = num(cnt.value), k = num(dil.value), v = num(vol.value);
        // 5 large squares = 80 small; small square 1/400 mm^2, depth 0.1 mm -> 1/4000 mm^3; 80 small -> 0.02 mm^3
        const perMl = n * k / 0.02 * 1000;
        out.innerHTML = '';
        out.append(
          el('p', { class: 'big-res' }, f2(perMl / 1e9) + ' млрд/мл'),
          el('table', { class: 'res-table' },
            el('tr', {}, el('td', {}, 'Объём камеры над 5 большими квадратами'), el('td', {}, '0,02 мм³ (80 малых по 1/4000 мм³)')),
            el('tr', {}, el('td', {}, 'Спермиев в эякуляте'), el('td', {}, f1(perMl * v / 1e9) + ' млрд'))),
          el('p', { class: 'small' }, 'Формула: C = n · k / 0,02 мм³ · 1000 (на 1 мл), где n — спермиев в 5 больших квадратах по диагонали, k — кратность разбавления. При разбавлении в 200 раз получается C = n / 100 млрд/мл.'),
          srcLine(['PP:225', 'A:113', 'PP:224'], 'Подсчёт по диагонали и формула C = n/100 —'));
      }
      [cnt, dil, vol].forEach(x => x.addEventListener('input', calc));
      root.append(el('div', { class: 'calc' },
        el('div', { class: 'inputs' }, field('Спермиев в 5 больших квадратах', cnt), field('Разбавление, раз', dil), field('Объём эякулята', vol, 'мл')),
        out));
      calc();
    },
  });

  // ---------- heat / insemination calendar (cow) ----------
  VO.addCalc({
    id: 'calendar',
    title: 'Корова: когда осеменять и когда ждать следующую охоту',
    note: 'по правилам практики и срокам цикла',
    render(root) {
      const now = new Date();
      const pad = x => String(x).padStart(2, '0');
      const date = el('input', { type: 'date', value: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) });
      const time = el('input', { type: 'time', value: '06:00' });
      const out = el('div', { class: 'outputs' });
      const fmt = d => d.toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
      const fmtD = d => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
      function calc() {
        if (!date.value || !time.value) return;
        const t = new Date(date.value + 'T' + time.value + ':00');
        const h = t.getHours();
        // practice: detected at night -> inseminate at 7-8 a.m.; detected during the day -> 19-20 h; repeat after 10-12 h
        const first = new Date(t);
        if (h < 7) first.setHours(7, 30, 0, 0);
        else if (h < 19) first.setHours(19, 30, 0, 0);
        else { first.setDate(first.getDate() + 1); first.setHours(7, 30, 0, 0); }
        const second = new Date(first.getTime() + 11 * 3600e3);
        const check = new Date(second.getTime() + 24 * 3600e3);
        const next = new Date(t.getTime() + 21 * 86400e3);
        const nextA = new Date(t.getTime() + 18 * 86400e3), nextB = new Date(t.getTime() + 22 * 86400e3);
        out.innerHTML = '';
        out.append(el('table', { class: 'res-table' },
          el('tr', {}, el('td', {}, 'Первое осеменение'), el('td', {}, el('b', {}, fmt(first)))),
          el('tr', {}, el('td', {}, 'Повторное (через 10–12 ч)'), el('td', {}, fmt(second))),
          el('tr', {}, el('td', {}, 'Ректально проверить овуляцию (через 24 ч)'), el('td', {}, fmt(check))),
          el('tr', {}, el('td', {}, 'Если не оплодотворилась — следующая охота'), el('td', {}, '≈ ' + fmtD(next) + ' (от ' + fmtD(nextA) + ' до ' + fmtD(nextB) + ')'))),
          el('p', { class: 'small' }, 'Правило практики: выявленных в охоте ночью осеменяют в 7–8 ч утра, выявленных днём — в 19–20 ч; повторно — через 10–12 ч; через 24 ч после последнего осеменения ректально проверяют, была ли овуляция. Цикл коровы — 18–22 сут, в среднем 21.'),
          srcLine(['prac:14', 'S:31'], ''),
          el('p', { class: 'small muted' }, 'По Н. И. Полянцеву однократное осеменение не уступает двукратному, а повторное нужно, если охота затянулась.'),
          srcLine(['P:443'], ''));
      }
      [date, time].forEach(x => x.addEventListener('input', calc));
      root.append(el('div', { class: 'calc' },
        el('div', { class: 'inputs' }, field('Дата выявления охоты', date), field('Время', time)),
        out));
      calc();
    },
  });
})();
