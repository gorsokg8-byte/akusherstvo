// Schemes (SVG). Colours come from CSS variables (classes in css/app.css), so pictures follow the light/dark theme.
// All schemes are simplified drawings made for this site, not copies of textbook figures.
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const head = (w, h) => `<svg class="vf" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" role="img">` +
    '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ar"/></marker>' +
    '<marker id="arm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="arm"/></marker></defs>';
  const T = (x, y, s, cls, anchor) => `<text x="${x}" y="${y}" class="${cls || 't'}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
  const R = (x, y, w, h, cls, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx == null ? 6 : rx}" class="${cls || 'bx'}"/>`;
  const C = (cx, cy, r, cls) => `<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls || 'bx'}"/>`;
  const E = (cx, cy, rx, ry, cls) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" class="${cls || 'bx'}"/>`;
  const L = (x1, y1, x2, y2, cls, arrow, style) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls || 'ln'}"${arrow ? ` marker-end="url(#${arrow === true ? 'ar' : arrow})"` : ''}${style ? ` style="${style}"` : ''}/>`;
  const P = (d, cls, arrow, style) => `<path d="${d}" class="${cls || 'ln'}"${arrow ? ` marker-end="url(#${arrow === true ? 'ar' : arrow})"` : ''}${style ? ` style="${style}"` : ''}/>`;
  // box with centred lines; first line bold
  const B = (x, y, w, h, cls, lines) => {
    const n = lines.length, lh = 16, y0 = y + h / 2 - (n - 1) * lh / 2 + 4.5;
    return R(x, y, w, h, cls) + lines.map((s, i) => T(x + w / 2, y0 + i * lh, s, i === 0 ? 'tb' : 'tm', 'middle')).join('');
  };
  // leader label: thin line from a point on the drawing to the text
  const lab = (x1, y1, x2, y2, s, anchor, cls) => L(x1, y1, x2, y2, 'lm') + T(x2 + (anchor === 'end' ? -3 : anchor === 'middle' ? 0 : 3), y2 + (anchor === 'middle' ? (y2 >= y1 ? 13 : -4) : 4), s, cls || 't', anchor || 'start');
  // numbered marker
  const num = (x, y, n) => C(x, y, 8, 'bxw') + T(x, y + 4, String(n), 'tb', 'middle');
  // small sperm glyph: head at (x, y), tail pointing along angle (deg)
  const sperm = (x, y, ang, s, cls) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s || 1})">` +
    `<ellipse cx="0" cy="0" rx="4.5" ry="3" class="${cls || 'f3'}"/>` +
    '<path d="M4,0 q4,-3 8,0 t8,0 t8,0" class="lm" style="stroke-width:1.1"/></g>';
  // deterministic pseudo-random numbers for scattered dots
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const fig = (id, caption, src, svg) => VO.addFig(id, { caption, src, svg });

  // ---------- male tract: path of spermatozoa ----------
  fig('male-path', 'Путь спермиев у самца (схема)', ['lec:1', 'S:19'], () => {
    const x = 16, w = 252, gap = 18;
    const rows = [
      ['bxa', ['Семенник', 'извитые канальцы — сперматогенез', 'клетки Лейдига — тестостерон']],
      ['bxa', ['Придаток', 'головка → тело → хвост', 'дозревание и хранение спермиев']],
      ['bx', ['Спермиопровод', 'в семенном канатике,', 'через паховый канал в таз']],
      ['bx', ['Ампула спермиопровода']],
      ['bxw', ['Мочеполовой канал', 'спермии + секреты желёз = сперма']],
      ['bxo', ['Половой член', 'эякуляция']],
    ];
    const hOf = lines => 14 + lines.length * 16;
    let total = 20;
    rows.forEach(([, l], i) => { total += hOf(l) + (i < rows.length - 1 ? gap : 0); });
    let s = head(420, total), y = 10;
    const ys = [];
    rows.forEach(([cls, lines], i) => {
      const hh = hOf(lines);
      s += B(x, y, w, hh, cls, lines);
      ys.push([y, hh]);
      if (i < rows.length - 1) s += L(x + w / 2, y + hh, x + w / 2, y + hh + gap - 2, 'ln', true);
      y += hh + gap;
    });
    const [yc, hc] = ys[4], gx = 300, gw = 114;
    ['Пузырьковидные', 'Предстательная', 'Луковичные'].forEach((g, i) => {
      const gy = yc - 50 + i * 36;
      s += B(gx, gy, gw, 28, 'bxl', [g]) + L(gx, gy + 14, x + w + 2, yc + hc / 2, 'lm', 'arm');
    });
    s += T(gx + gw / 2, yc - 58, 'придаточные железы', 'tl', 'middle');
    return s + '</svg>';
  });

  // ---------- testis and epididymis ----------
  fig('testis', 'Семенник и придаток (схема продольного разреза)', ['P:50', 'PM:56', 'PP:28', 'D:22'], () => {
    const cx = 140, cy = 160, rx = 74, ry = 104;
    let s = head(420, 350);
    s += E(cx, cy, rx, ry, 'bxa');
    // mediastinum and septa
    s += P(`M${cx},${cy - ry + 10} L${cx},${cy + 30}`, 'ln', false, 'stroke-width:5;stroke-linecap:round');
    [140, 165, 195, 220, 40, 15, -15, -40].forEach(a => {
      const t = a * Math.PI / 180;
      const bx = cx + rx * Math.cos(t), by = cy + ry * Math.sin(t);
      const my = Math.max(cy - ry + 22, Math.min(cy + 28, cy + ry * Math.sin(t) * 0.45));
      s += L(cx, my, bx, by, 'lm');
    });
    // convoluted tubules
    const tub = (x0, y0) => P(`M${x0},${y0} q5,-7 10,0 t10,0 t10,0 M${x0 + 2},${y0 + 8} q5,-7 10,0 t10,0 t10,0`, 'c1', false, 'fill:none;stroke-width:1.3');
    s += tub(84, 140) + tub(88, 196) + tub(160, 206);
    // rete testis -> efferent ducts -> head of epididymis
    s += P(`M${cx},${cy - ry + 16} C176,52 204,56 220,66`, 'lm') + P(`M${cx},${cy - ry + 24} C180,66 206,72 220,78`, 'lm');
    // epididymis
    s += E(240, 72, 24, 17, 'bxl');
    s += P('M250,88 C268,130 268,190 250,232', 'c2', false, 'fill:none;stroke-width:16;stroke-linecap:round;opacity:.35');
    s += P('M250,88 C268,130 268,190 250,232', 'c2', false, 'fill:none;stroke-width:2');
    s += E(236, 252, 20, 14, 'bxl');
    // ductus deferens
    s += P('M252,262 C284,270 296,248 298,216 L300,30', 'ln', true);
    // numbered markers on the testis
    s += num(cx - rx - 2, cy - 44, 1) + num(cx - 44, cy - 58, 2) + num(76, 162, 3) + num(cx + 14, cy - 20, 4);
    // right-hand labels
    s += lab(264, 72, 306, 72, 'головка придатка');
    s += lab(266, 160, 306, 160, 'тело придатка');
    s += lab(256, 252, 306, 252, 'хвост придатка');
    s += T(306, 34, 'спермиопровод', 't');
    // legend
    s += T(16, 290, '1 — белочная оболочка;  2 — перегородки и дольки;', 't');
    s += T(16, 308, '3 — извитые семенные канальцы (сперматогенез);', 't');
    s += T(16, 326, '4 — средостение; между канальцами — клетки Лейдига', 't');
    return s + '</svg>';
  });

  // ---------- female tract (cow), dorsal view ----------
  fig('female-tract', 'Половые органы коровы (схема, вид сверху)', ['prac:4', 'S:14', 'S:192'], () => {
    let s = head(400, 440);
    const tube = (d, w) => P(d, 'c1', false, `fill:none;stroke-width:${w + 3};stroke-linecap:round`) + P(d, 'c1', false, `fill:none;stroke:var(--accent-soft);stroke-width:${w};stroke-linecap:round`);
    s += tube('M188,214 C178,150 120,120 92,140 C68,158 80,196 106,190', 24);
    s += tube('M212,214 C222,150 280,120 308,140 C332,158 320,196 294,190', 24);
    [[176, 172], [158, 146], [132, 134], [106, 140], [88, 162], [224, 172], [242, 146], [268, 134], [294, 140], [312, 162]].forEach(([x, y]) => { s += C(x, y, 3, 'f2'); });
    // body, cervix, vagina, vestibule
    s += R(172, 206, 56, 34, 'bxa', 10);
    s += R(178, 240, 44, 64, 'bx', 6);
    [252, 264, 276, 288].forEach(y => { s += L(181, y, 196, y + 3, 'lm') + L(219, y, 204, y + 3, 'lm'); });
    s += L(200, 242, 200, 302, 'ld');
    s += R(170, 304, 60, 72, 'bxa', 8);
    s += R(176, 376, 48, 40, 'bxw', 10);
    s += P('M190,416 q10,14 20,0', 'ln');
    // oviducts with infundibulum over the ovaries
    s += P('M106,190 C100,206 92,210 84,212', 'ln', false, 'fill:none;stroke-width:1.6') + P('M294,190 C300,206 308,210 316,212', 'ln', false, 'fill:none;stroke-width:1.6');
    s += P('M56,218 Q70,202 86,214', 'ln', false, 'fill:none') + P('M344,218 Q330,202 314,214', 'ln', false, 'fill:none');
    s += E(70, 228, 15, 10, 'bxl') + E(330, 228, 15, 10, 'bxl');
    // labels
    s += lab(62, 222, 26, 192, 'яичник', 'middle');
    s += lab(92, 212, 40, 292, 'яйцевод:', 'start', 'tb') + T(16, 310, 'воронка, ампула, перешеек', 't');
    s += lab(300, 128, 300, 96, 'рог матки', 'middle') + T(300, 72, 'карункулы (точки)', 'tl', 'middle');
    s += lab(228, 232, 250, 254, 'тело матки');
    s += lab(222, 276, 250, 282, 'шейка матки') + T(253, 298, 'до 12 см, складки', 'tm');
    s += lab(230, 340, 250, 340, 'влагалище');
    s += lab(224, 396, 250, 396, 'преддверие, вульва');
    return s + '</svg>';
  });

  // ---------- gametogenesis ----------
  fig('gametogenesis', 'Сперматогенез и овогенез (схема)', ['prac:1', 'S:128'], () => {
    let s = head(420, 350);
    const sx = 170, ox = 330;
    s += T(sx, 18, 'Сперматогенез', 'tb', 'middle') + T(ox, 18, 'Овогенез', 'tb', 'middle');
    [[52, 'размножение'], [68, '(митоз)'], [108, 'рост'], [168, 'мейоз I'], [230, 'мейоз II'], [292, 'формирование']].forEach(([y, t]) => { s += T(6, y, t, 'tm'); });
    s += L(255, 30, 255, 335, 'ld');
    // spermatogenesis
    s += C(sx, 50, 9, 'bxa') + T(sx + 16, 54, 'сперматогония', 'tm');
    s += L(sx, 60, sx, 86, 'ln', true) + C(sx, 104, 15, 'bxa') + T(sx + 20, 108, 'сперматоцит I', 'tm');
    s += L(sx - 7, 118, sx - 17, 152, 'ln', true) + L(sx + 7, 118, sx + 17, 152, 'ln', true);
    s += C(sx - 20, 164, 10, 'bxa') + C(sx + 20, 164, 10, 'bxa') + T(sx + 34, 160, 'сперматоциты', 'tm') + T(sx + 34, 174, 'II порядка', 'tm');
    [-30, -10, 10, 30].forEach((dx, i) => { s += L(sx + (i < 2 ? -20 : 20), 175, sx + dx, 220, 'lm', 'arm') + C(sx + dx, 228, 7, 'bxa'); });
    s += T(sx, 250, '4 сперматиды', 'tm', 'middle');
    [-30, -10, 10, 30].forEach(dx => { s += sperm(sx + dx, 270, 90, 0.85); });
    s += T(sx, 326, '4 спермия', 'tb', 'middle');
    // oogenesis
    s += C(ox, 50, 9, 'bxl') + T(ox + 16, 54, 'овогония', 'tm');
    s += L(ox, 60, ox, 80, 'ln', true) + C(ox, 104, 21, 'bxl') + T(ox + 26, 100, 'овоцит I', 'tm') + T(ox + 26, 114, '(рост)', 'tm');
    s += L(ox, 126, ox, 142, 'ln', true) + C(ox, 164, 19, 'bxl') + C(ox + 28, 150, 5, 'bxl');
    s += T(ox, 198, 'овоцит II + тельце', 'tm', 'middle');
    s += L(ox, 206, ox, 220, 'ln', true) + C(ox, 240, 18, 'bxl') + C(ox + 27, 228, 5, 'bxl');
    s += T(ox, 274, 'яйцеклетка + тельце', 'tm', 'middle');
    s += T(ox, 296, 'стадии формирования нет', 'tm', 'middle');
    s += T(ox, 326, '1 яйцеклетка + 3 тельца', 'tb', 'middle');
    return s + '</svg>';
  });

  // ---------- sexual cycle of the cow ----------
  fig('cycle-cow', 'Половой цикл коровы: стадии и гормоны (схематично, уровни гормонов условные); 0 — день охоты', ['S:27', 'S:31', 'S:32', 'D:67', 'D:52', 'D:57'], () => {
    const W = 420, H = 312, x0 = 30, x1 = 410, t0 = -3, t1 = 21;
    const X = t => x0 + (t - t0) / (t1 - t0) * (x1 - x0);
    const yTop = 120, yBot = 258, Y = v => yBot - v * (yBot - yTop);
    let s = head(W, H);
    s += T(x0, 14, 'Стадии по учебнику (торможение 1–3 сут, цикл 18–22 сут)', 'tm');
    [[-3, 1, 'bxo', 'возбужд.'], [1, 4, 'bxw', 'торм.'], [4, 19, 'bxa', 'уравновешивание'], [19, 21, 'bxo', '']].forEach(([a, b, cls, t]) => {
      s += R(X(a), 22, X(b) - X(a), 26, cls, 4) + (t ? T((X(a) + X(b)) / 2, 39, t, 'tm', 'middle') : '');
    });
    s += L(X(0), 52, X(0), yBot, 'ld') + T(X(0), 66, 'охота', 'tb', 'middle');
    s += L(X(1), 72, X(1), yBot, 'ld') + T(X(1) + 3, 86, 'овуляция', 't');
    s += T(X(-2), 104, 'течка', 'tm', 'middle');
    const g = (t, m, sd) => Math.exp(-((t - m) * (t - m)) / (2 * sd * sd));
    const curves = [
      ['c4', 'эстрогены', t => 0.06 + 0.9 * g(t, -0.4, 0.8) + 0.22 * g(t, 9, 1.6) + 0.8 * g(t, 21.4, 0.8)],
      ['c2', 'ЛГ', t => 0.04 + 0.95 * g(t, 0, 0.22)],
      ['c1', 'прогестерон', t => 0.04 + 0.86 / (1 + Math.exp(-(t - 6) / 0.9)) * (1 - 1 / (1 + Math.exp(-(t - 17.6) / 0.55)))],
      ['c3', 'PGF2α', t => 0.03 + 0.55 * g(t, 15.8, 0.16) + 0.75 * g(t, 16.6, 0.16) + 0.6 * g(t, 17.4, 0.16)],
    ];
    curves.forEach(([cls, , f]) => {
      let d = '';
      for (let i = 0; i <= 480; i++) { const t = t0 + (t1 - t0) * i / 480; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(f(t)).toFixed(1); }
      s += P(d, cls, false, 'fill:none;stroke-width:2');
    });
    s += L(x0, yBot, x1, yBot, 'lm');
    [0, 4, 8, 12, 16, 21].forEach(t => { s += L(X(t), yBot, X(t), yBot + 4, 'lm') + T(X(t), yBot + 16, String(t), 'tm', 'middle'); });
    s += T(x1, yBot + 30, 'сутки', 'tm', 'end');
    curves.forEach(([cls, name], i) => { const lx = x0 + i * 96, ly = H - 10; s += L(lx, ly - 4, lx + 18, ly - 4, cls, false, 'stroke-width:3') + T(lx + 22, ly, name, 't'); });
    return s + '</svg>';
  });

  // ---------- neurohumoral regulation ----------
  fig('hpg', 'Нейрогуморальная регуляция полового цикла (схема): сплошные стрелки — гормоны, пунктир — обратная связь', ['lec:3', 'lec:4', 'D:54', 'D:52', 'D:57', 'prac:10', 'prac:11'], () => {
    let s = head(420, 452);
    s += B(60, 8, 300, 34, 'bx', ['Среда: свет, самец, корм → органы чувств']);
    s += L(210, 42, 210, 58, 'ln', true);
    s += B(60, 60, 300, 32, 'bx', ['Кора головного мозга']);
    s += L(210, 92, 210, 108, 'ln', true);
    s += B(60, 110, 300, 40, 'bxa', ['Гипоталамус', 'гонадолиберин (ГнРГ); окситоцин']);
    s += L(210, 150, 210, 166, 'ln', true);
    s += B(60, 168, 300, 40, 'bxa', ['Гипофиз (передняя доля)', 'ФСГ, ЛГ, пролактин']);
    s += L(150, 208, 110, 246, 'ln', true) + T(108, 226, 'ФСГ', 'tb', 'end');
    s += L(270, 208, 310, 246, 'ln', true) + T(312, 226, 'ЛГ, пролактин', 'tb');
    s += B(14, 248, 186, 56, 'bxo', ['Фолликул', 'эстрогены: течка,', 'возбуждение, охота']);
    s += B(220, 248, 186, 56, 'bxw', ['Жёлтое тело', 'прогестерон: готовит матку,', 'сохраняет беременность']);
    s += L(200, 276, 218, 276, 'ln', true) + L(209, 312, 209, 282, 'lm') + T(209, 324, 'пик ЛГ → овуляция', 'tm', 'middle');
    s += B(60, 360, 300, 46, 'bxd', ['Матка (эндометрий)', 'нет беременности → PGF2α']);
    s += L(313, 360, 313, 306, 'ln', true) + T(318, 342, 'лютеолиз', 'tb');
    s += L(107, 304, 107, 358, 'ln', true) + T(112, 342, 'рост эндометрия', 'tm');
    s += P('M14,276 L6,276 L6,188 L58,188', 'ld', 'arm') + T(10, 236, '+', 'tb');
    s += P('M406,276 L414,276 L414,130 L362,130', 'ld', 'arm') + T(410, 236, '−', 'tb', 'end');
    s += T(10, 428, '+  пик эстрогенов вызывает выброс ЛГ', 'tm');
    s += T(10, 444, '−  прогестерон тормозит ГнРГ, ФСГ и ЛГ', 'tm');
    return s + '</svg>';
  });

  // ---------- spermatozoon ----------
  fig('sperm', 'Строение спермия (схема, пропорции примерные; общая длина 60–70 мкм)', ['P:397', 'S:53', 'lec:5'], () => {
    let s = head(420, 190);
    const cy = 92;
    s += E(52, cy, 30, 18, 'bxa');
    s += P(`M52,${cy - 18} A30,18 0 0,0 52,${cy + 18} A10,18 0 0,1 52,${cy - 18} Z`, 'bxl');
    s += E(60, cy, 15, 10, 'fs1') + E(60, cy, 15, 10, 'lm');
    s += R(82, cy - 4, 9, 8, 'bxw', 2);
    s += R(91, cy - 6, 78, 12, 'bx', 4);
    for (let x = 93; x < 167; x += 6) s += L(x, cy + 6, x + 5, cy - 6, 'c2');
    let d = `M169,${cy}`;
    for (let x = 169; x < 372; x += 20) d += ' q5,-7 10,0 t10,0';
    s += P(d, 'ln', false, 'stroke-width:2.2');
    s += P(`M372,${cy} q5,-5 10,0 t10,0 t10,0`, 'lm');
    s += lab(36, cy - 14, 18, 30, 'акросома: гиалуронидаза, акрозин', 'start', 'tl');
    s += lab(86, cy - 4, 120, 52, 'шейка: центриоль, самое слабое место');
    s += lab(300, cy - 6, 300, 30, 'хвост (жгутик)', 'middle');
    s += lab(60, cy + 10, 30, 150, 'головка: ядро (ДНК)');
    s += lab(130, cy + 6, 160, 132, 'тело: спираль митохондрий — энергия');
    s += lab(392, cy + 3, 410, 170, 'концевой отдел', 'end');
    return s + '</svg>';
  });

  // ---------- types of sperm movement ----------
  fig('motion', 'Виды движения спермиев', ['A:73', 'D:93', 'lec:6'], () => {
    let s = head(420, 170);
    s += sperm(30, 70, 180, 1.4) + P('M58,70 L120,70', 'c1', true, 'stroke-width:1.6');
    s += T(70, 128, 'прямолинейно-', 'tb', 'middle') + T(70, 144, 'поступательное', 'tb', 'middle') + T(70, 160, 'норма', 'tl', 'middle');
    s += P('M210,40 A30,30 0 1,1 209,40', 'c2', true, 'stroke-width:1.6;fill:none') + sperm(210, 40, 180, 1.2);
    s += T(210, 128, 'манежное', 'tb', 'middle') + T(210, 144, '(по кругу)', 'tm', 'middle') + T(210, 160, 'ненормальное', 'tm', 'middle');
    s += sperm(330, 70, 180, 1.4) + P('M318,48 q12,-10 24,0', 'c4', true, 'fill:none;stroke-width:1.4') + P('M342,92 q-12,10 -24,0', 'c4', true, 'fill:none;stroke-width:1.4');
    s += T(350, 128, 'колебательное', 'tb', 'middle') + T(350, 144, '(на месте)', 'tm', 'middle') + T(350, 160, 'ненормальное', 'tm', 'middle');
    return s + '</svg>';
  });

  // ---------- artificial vagina ----------
  fig('av', 'Искусственная вагина (продольный разрез, схема)', ['PP:212', 'S:70', 'prac:6'], () => {
    let s = head(420, 240);
    const x0 = 50, x1 = 262, yT = 70, yB = 150, cT = 96, cB = 124;
    // water and air between the cylinder and the rubber chamber
    s += R(x0 + 2, yT + 2, x1 - x0 - 4, cT - yT - 2, 'fs1', 0) + R(x0 + 2, cB, x1 - x0 - 4, yB - cB - 2, 'fs1', 0);
    s += R(x0, yT, x1 - x0, yB - yT, 'ln', 4);
    // rubber chamber, its ends turned over the cylinder
    s += P(`M${x0 - 12},${cT} L${x1 + 12},${cT} M${x0 - 12},${cB} L${x1 + 12},${cB}`, 'c3', false, 'stroke-width:3');
    s += P(`M${x0 - 12},${cT} C${x0 - 20},${cT} ${x0 - 20},${yT} ${x0},${yT} M${x0 - 12},${cB} C${x0 - 20},${cB} ${x0 - 20},${yB} ${x0},${yB}`, 'c3', false, 'fill:none;stroke-width:3');
    s += R(x0 - 6, yT - 6, 10, yB - yT + 12, 'bxw', 3) + R(x1 - 4, yT - 6, 10, yB - yT + 12, 'bxw', 3);
    // valve
    s += R(150, yT - 22, 16, 22, 'bx', 2) + L(158, yT - 32, 158, yT - 22, 'ln');
    // cone and receiver
    s += P(`M${x1 + 12},${cT} L${x1 + 56},${cT + 8} L${x1 + 56},${cB - 8} L${x1 + 12},${cB}`, 'bx');
    s += R(x1 + 56, cT + 4, 70, 20, 'bxl', 8) + R(x1 + 62, cT + 8, 58, 12, 'fpn', 6);
    // labels
    s += T(158, 30, 'кран: вода и воздух', 't', 'middle');
    s += T(x0, 56, 'цилиндр (корпус)', 't');
    s += lab(236, cT, 262, 52, 'резиновая камера');
    s += T(8, 114, 'вход', 'tm');
    s += lab(x0 - 1, yB + 6, x0 - 1, 178, 'кольца', 'middle');
    s += lab(130, yB - 12, 140, 178, 'вода и воздух', 'start') + T(143, 197, 'внутри 40–42 °C', 'tm');
    s += lab(x1 + 34, cB - 6, x1 + 34, 178, 'конус', 'middle');
    s += lab(x1 + 91, cB, x1 + 91, 206, 'спермоприёмник', 'middle') + T(x1 + 91, 234, '(двустенный)', 'tm', 'middle');
    return s + '</svg>';
  });

  // ---------- density of semen under the microscope ----------
  fig('density', 'Густота спермы под микроскопом: Г, С, Р (схема)', ['S:76', 'A:103'], () => {
    let s = head(420, 190);
    [[70, 'Г — густая', 'промежуток меньше', 'длины спермия', 75, 1], [210, 'С — средняя', 'промежуток ≈', 'длине спермия', 28, 7], [350, 'Р — редкая', 'промежуток больше', 'длины спермия', 9, 3]].forEach(([cx, t1, t2, t3, n, seed]) => {
      const r = 60, cy = 70, rnd = rng(seed * 7919);
      s += C(cx, cy, r, 'bx');
      for (let i = 0; i < n; i++) {
        let x, y;
        do { x = cx + (rnd() * 2 - 1) * (r - 10); y = cy + (rnd() * 2 - 1) * (r - 10); } while ((x - cx) ** 2 + (y - cy) ** 2 > (r - 12) ** 2);
        s += sperm(x, y, rnd() * 360, 0.8);
      }
      s += T(cx, 150, t1, 'tb', 'middle') + T(cx, 166, t2, 'tm', 'middle') + T(cx, 180, t3, 'tm', 'middle');
    });
    return s + '</svg>';
  });

  // ---------- Goryaev chamber ----------
  fig('goryaev', 'Сетка камеры Горяева (фрагмент): считают спермиев в 5 больших квадратах по диагонали', ['PP:225', 'A:113'], () => {
    let s = head(420, 256);
    const x0 = 14, y0 = 14, S = 44;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const diag = i === j;
      s += R(x0 + j * S, y0 + i * S, S, S, diag ? 'bxl' : 'bx', 0);
      if (diag) for (let k = 1; k < 4; k++) s += L(x0 + j * S + k * S / 4, y0 + i * S, x0 + j * S + k * S / 4, y0 + (i + 1) * S, 'lm') + L(x0 + j * S, y0 + i * S + k * S / 4, x0 + (j + 1) * S, y0 + i * S + k * S / 4, 'lm');
    }
    const rnd = rng(31);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) s += sperm(x0 + i * S + 7 + rnd() * 28, y0 + i * S + 7 + rnd() * 28, rnd() * 360, 0.55);
    const tx = x0 + 5 * S + 16;
    s += T(tx, 40, '5 больших квадратов', 'tb') + T(tx, 56, 'по диагонали = 80 малых', 't');
    s += T(tx, 96, 'малый квадрат:', 'tb') + T(tx, 112, '1/400 мм², глубина 0,1 мм', 't');
    s += T(tx, 152, 'объём над 80 малыми:', 'tb') + T(tx, 168, '0,02 мм³', 't');
    s += T(tx, 208, 'разбавление 1:200 →', 'tb') + T(tx, 224, 'C = n / 100 млрд/мл', 't');
    return s + '</svg>';
  });

  // ---------- Dewar vessel ----------
  fig('dewar', 'Сосуд Дьюара (разрез, схема)', ['P:420', 'PP:237', 'PP:238', 'P:421'], () => {
    let s = head(420, 380);
    s += R(20, 70, 180, 290, 'bx', 26);
    s += R(36, 104, 148, 240, 'fpn', 20) + R(36, 104, 148, 240, 'ln', 20);
    s += R(38, 200, 144, 142, 'fs1', 18) + L(38, 200, 182, 200, 'c3');
    s += T(110, 194, 'жидкий азот −196 °C', 'tm', 'middle');
    s += R(96, 30, 28, 76, 'bx', 2) + R(90, 14, 40, 28, 'bxw', 4) + L(100, 18, 100, 40, 'lm') + L(120, 18, 120, 40, 'lm');
    [[58, 102, 1], [116, 118, 2]].forEach(([x, nx, n]) => {
      const c = x + 23;
      s += P(`M${c},210 L${c},128 Q${c},112 ${nx},106 L${nx},58 q0,-8 ${n === 1 ? 6 : -6},-8`, 'ln', false, 'fill:none');
      s += R(x, 210, 46, 110, 'bxl', 4);
      for (let k = 0; k < 5; k++) s += L(x + 7 + k * 8, 222, x + 7 + k * 8, 312, 'c2');
      s += T(c, 336, '№ ' + n, 'tm', 'middle');
    });
    s += lab(130, 24, 214, 24, 'пробка из пенопласта:') + T(217, 40, 'пазы отводят пары азота', 'tm');
    s += lab(124, 84, 214, 70, 'горловина (стеклопластик)');
    s += lab(200, 140, 214, 108, 'наружный корпус (кожух)');
    s += lab(184, 170, 214, 140, 'внутренний сосуд');
    s += lab(192, 262, 214, 176, 'между стенками —') + T(217, 192, 'теплоизоляция (вакуум)', 't');
    s += lab(142, 236, 214, 232, 'канистры (3–6 шт.) на') + T(217, 248, 'штангах с крючком и номером', 't');
    s += lab(150, 300, 214, 296, 'пайеты (соломинки)');
    return s + '</svg>';
  });

  // ---------- recto-cervical insemination ----------
  fig('ai-methods', 'Ректоцервикальный способ (схема, вид сбоку): шейку матки фиксируют рукой через стенку прямой кишки, пипетку вводят в канал шейки на 4–6 см', ['prac:16', 'lec:8'], () => {
    let s = head(420, 262);
    // rectum
    s += P('M10,36 L300,36 C340,36 370,48 410,48 M10,96 L300,96 C340,96 370,84 410,84', 'ln', false, 'fill:none');
    s += T(14, 28, 'прямая кишка', 'tm');
    // vagina, cervix with folds, uterus
    s += P('M10,142 L200,138 M10,206 L200,210', 'ln', false, 'fill:none');
    s += R(200, 150, 70, 48, 'bx', 10);
    [214, 228, 242, 256].forEach(x => { s += L(x, 150, x, 160, 'lm') + L(x, 198, x, 188, 'lm'); });
    s += L(200, 174, 270, 174, 'ld');
    s += P('M270,154 C312,144 334,118 368,120 C398,122 404,160 378,172 C350,186 312,194 270,194', 'bxa');
    s += T(340, 214, 'матка', 'tm', 'middle');
    // forearm in the rectum, fingers cup the cervix through the wall
    s += R(0, 50, 196, 32, 'bxo', 14);
    s += P('M194,58 C226,62 252,96 266,150', 'c1', false, 'fill:none;stroke-width:9;stroke-linecap:round;opacity:.55');
    s += P('M188,78 C206,96 210,120 206,150', 'c1', false, 'fill:none;stroke-width:9;stroke-linecap:round;opacity:.55');
    s += T(14, 116, 'рука в перчатке', 't') + T(14, 131, 'фиксирует шейку', 't') + L(70, 84, 60, 104, 'lm');
    // pipette with syringe
    s += R(0, 168, 26, 12, 'bxw', 3) + L(26, 174, 252, 174, 'c2', false, 'stroke-width:3') + C(252, 174, 3, 'f2');
    s += T(60, 198, 'влагалище', 'tm');
    s += lab(110, 176, 110, 228, 'пипетка 45 см со шприцем', 'middle');
    s += lab(235, 198, 235, 228, 'шейка матки:', 'start') + T(238, 248, 'пипетка на 4–6 см', 'tm');
    return s + '</svg>';
  });

  // ---------- fertilization ----------
  fig('fertilization', 'Оплодотворение: этапы (схема)', ['lec:8', 'lec:9', 'P:65', 'D:195'], () => {
    let s = head(420, 440);
    const egg = (cx, cy, corona) => {
      let e = '';
      if (corona) for (let k = 0; k < 18; k++) { const a = k / 18 * 2 * Math.PI; e += C(cx + 40 * Math.cos(a), cy + 40 * Math.sin(a), 5, 'bxl'); }
      return e + C(cx, cy, 32, 'bx') + C(cx, cy, 26, 'fs1') + C(cx, cy, 26, 'lm');
    };
    const panels = [
      [105, 82, '1. Спермии у лучистого венца,', 'гиалуронидаза'],
      [315, 82, '2. Акросомная реакция,', 'прозрачная оболочка'],
      [105, 222, '3. Один спермий внутри,', 'хвост отделился'],
      [315, 222, '4. Мужской и женский', 'пронуклеусы сближаются'],
      [210, 360, '5. Зигота:', 'хромосомы объединены'],
    ];
    panels.forEach(([cx, cy, t1, t2], i) => {
      if (i === 0) { s += egg(cx, cy, true); [[-62, -16, 15], [-58, 24, -20], [62, -24, 160], [58, 28, 200], [-30, -52, 60]].forEach(([dx, dy, a]) => { s += sperm(cx + dx, cy + dy, a + 180, 1.1); }); }
      if (i === 1) { s += egg(cx, cy, false) + sperm(cx - 36, cy - 6, 180, 1.2) + C(cx - 40, cy - 6, 6, 'bxl'); }
      if (i === 2) { s += egg(cx, cy, false) + E(cx - 8, cy, 6, 4, 'f3'); }
      if (i === 3) { s += egg(cx, cy, false) + C(cx - 9, cy, 7, 'bxa') + C(cx + 9, cy, 7, 'bxl'); }
      if (i === 4) { s += egg(cx, cy, false) + C(cx, cy, 9, 'bxo'); }
      s += T(cx, cy + 54, t1, 'tb', 'middle') + T(cx, cy + 69, t2, 'tm', 'middle');
    });
    return s + '</svg>';
  });

  // ---------- cleavage and blastocyst ----------
  fig('cleavage', 'Дробление и бластоциста (схема). У коровы дробление ≈ 8 сут: первые 4 сут — в яйцеводе, затем в матке', ['lec:9', 'S:129', 'S:161', 'D:198'], () => {
    let s = head(420, 290);
    const cells = [
      [52, 60, 'зигота', [[0, 0, 22]]],
      [152, 60, '2 бластомера', [[-11, 0, 11], [11, 0, 11]]],
      [252, 60, '4 бластомера', [[-10, -10, 10], [10, -10, 10], [-10, 10, 10], [10, 10, 10]]],
      [352, 60, '8 бластомеров', [[-12, -12, 8], [0, -14, 8], [12, -12, 8], [-14, 0, 8], [14, 0, 8], [-12, 12, 8], [0, 14, 8], [12, 12, 8]]],
    ];
    cells.forEach(([cx, cy, t, cs], i) => {
      s += C(cx, cy, 30, 'bx') + cs.map(([dx, dy, r]) => C(cx + dx, cy + dy, r, 'bxa')).join('');
      s += T(cx, cy + 48, t, 'tm', 'middle');
      if (i < cells.length - 1) s += L(cx + 34, cy, cx + 64, cy, 'ln', true);
    });
    const mx = 70, my = 200;
    s += C(mx, my, 30, 'bx');
    const rnd = rng(5);
    for (let k = 0; k < 24; k++) { const a = rnd() * 2 * Math.PI, r = Math.sqrt(rnd()) * 18; s += C(mx + r * Math.cos(a), my + r * Math.sin(a), 6, 'bxa'); }
    s += T(mx, my + 48, 'морула', 'tb', 'middle') + T(mx, my + 63, '(«тутовая ягода»)', 'tm', 'middle');
    s += L(mx + 36, my, mx + 86, my, 'ln', true);
    const bx = 210, by = 200;
    s += C(bx, by, 44, 'bx') + C(bx, by, 36, 'fs1');
    for (let k = 0; k < 22; k++) { const a = k / 22 * 2 * Math.PI; s += C(bx + 38 * Math.cos(a), by + 38 * Math.sin(a), 4, 'bxo'); }
    s += E(bx - 18, by - 8, 13, 15, 'bxa');
    s += lab(bx + 30, by - 28, 280, 156, 'трофобласт', 'start', 'tb') + T(283, 172, '→ плодные оболочки', 'tm');
    s += lab(bx - 10, by - 8, 280, 196, 'эмбриобласт', 'start', 'tb') + T(283, 212, '→ зародыш', 'tm');
    s += lab(bx + 12, by + 14, 280, 236, 'полость', 'start', 'tb') + T(283, 252, 'с жидкостью', 'tm');
    s += T(bx, by + 62, 'бластоциста', 'tb', 'middle');
    return s + '</svg>';
  });
})();
