(() => {
  const el = id => document.getElementById(id);
  const number = (value, places = 4) => value.toLocaleString('ru-RU', {useGrouping: false, maximumFractionDigits: places});
  const mm = value => number(value) + ' мм';
  const range = ([min, max], unit = 'мм', places = 4) =>
    number(min, places) + ' … ' + number(max, places) + ' ' + unit;
  const field = (value, name, limits) => number(value) + ' ' + name + ' · ' + range(limits);
  const table = rows => '<table class="dtable sealDimensions"><tbody>' +
    rows.map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join('') +
    '</tbody></table>';
  const notes = body => '<details class="sealResultNotes"><summary>Источники и примечания</summary>' + body + '</details>';
  const ringSource = ring => `<p>DIN ISO 3601-1:2026-07, табл. ${ring.table}, с. ${ring.page - 6} (PDF ${ring.page}).</p>`;
  const source = (tableNumber, page) =>
    `ISO 3601-2:2025, табл. ${tableNumber}, с. ${page - 6} (PDF ${page})`;
  const fitNote = '<p>Предельные отклонения полей H8, H9, h6, h8, h9 и f7 — ГОСТ 25347-2013, табл. 6, 20 и 22 (ISO 286-2). Радиальный зазор — для соосных деталей.</p>';
  const codes = Object.keys(ISO_SEALS_DATA.rings).sort();
  const pageSize = 40;
  let visible = pageSize;
  let picked = null;

  function switchSystem(iso) {
    el('sealGostPanel').hidden = iso;
    el('sealIsoPanel').hidden = !iso;
    setPressed('sealGostSystem', !iso);
    setPressed('sealIsoSystem', iso);
    if (iso) renderCatalogue();
  }

  function setPressed(id, pressed) {
    el(id).classList.toggle('on', pressed);
    el(id).setAttribute('aria-pressed', String(pressed));
  }

  function switchMode(groove) {
    el('isoRingPanel').hidden = groove;
    el('isoGroovePanel').hidden = !groove;
    setPressed('isoRingTab', !groove);
    setPressed('isoGrooveTab', groove);
    if (groove) renderGroove();
  }

  function renderCatalogue() {
    const ringClass = el('isoClass').value;
    const rings = codes.map(code => isoSealRing(code, ringClass)).filter(Boolean);
    const section = el('isoSection');
    const previous = section.value;
    const sections = [...new Set(rings.map(ring => ring.d2))].sort((a, b) => a - b);
    section.innerHTML = '<option value="">Все сечения</option>' +
      sections.map(value => `<option value="${value}">d₂ = ${mm(value)}</option>`).join('');
    section.value = sections.includes(Number(previous)) ? previous : '';

    const query = el('isoCode').value.trim().toUpperCase();
    const diameterText = el('isoDiameter').value.trim().replace(',', '.');
    const diameter = Number(diameterText);
    const invalid = diameterText && (!Number.isFinite(diameter) || diameter <= 0);
    const matches = invalid ? [] : rings.filter(ring => ring.code.includes(query) &&
      (!diameterText || ring.d1 === diameter) && (!section.value || ring.d2 === Number(section.value)));
    el('isoCount').textContent = invalid ? 'Введите положительный диаметр в миллиметрах.'
      : `Найдено ${matches.length} из ${rings.length} типоразмеров.`;
    el('isoMore').hidden = matches.length <= visible;
    el('isoMore').textContent = el('isoMore').hidden ? 'Показать ещё' :
      `Показать ещё ${Math.min(pageSize, matches.length - visible)}`;
    const heading = '<div class="sealRowHead" aria-hidden="true"><span>Типоразмер</span><span>d₁, мм</span><span>d₂, мм</span><span></span></div>';
    el('isoList').hidden = Boolean(invalid);
    el('isoList').innerHTML = matches.length ? heading + matches.slice(0, visible).map(ring =>
      `<button type="button" class="sealRow" data-iso-code="${ring.code}" aria-label="Открыть кольцо ${ring.code}"><strong>${ring.code}</strong><span>${number(ring.d1)}</span><span>${number(ring.d2)}</span><span class="sealRowArrow" aria-hidden="true">›</span></button>`
    ).join('') : '<p class="note">Совпадений нет. Измените размер, серию или сбросьте фильтры.</p>';
  }

  function renderGroove() {
    el('isoChooseRing').hidden = Boolean(picked);
    el('isoSelection').hidden = !picked;
    if (!picked) return;
    const {ring, ringClass} = picked;
    el('isoSelected').textContent = ring.code + ' · ' +
      (ringClass === 'aerospace' ? 'авиационная серия' : 'класс ' + ringClass);
    el('isoRingDimensions').innerHTML = table([
      ['Внутренний диаметр d₁', mm(ring.d1) + ' · ' + range(ring.d1Limits)],
      ['Диаметр сечения d₂', mm(ring.d2) + ' · ' + range(ring.d2Limits)]
    ]) + notes(ringSource(ring));
    el('isoInputs').hidden = ringClass === 'aerospace';
    if (ringClass === 'aerospace') {
      el('isoResult').innerHTML = '<p>Для авиационной серии доступна карточка кольца. Приложение A ISO 3601-2 отсылает к канавкам по EN 3748.</p>';
      return;
    }

    const type = el('isoInstallation').value;
    const face = type === 'face';
    el('isoModeControl').hidden = face;
    el('isoBackupControl').hidden = face;
    el('isoPressureControl').hidden = !face;
    el('isoFluidControl').hidden = !face;
    el('isoSizeControl').hidden = true;
    el('isoResult').innerHTML = face ? axialResult(ring, ringClass) : radialResult(ring, ringClass, type);
  }

  function conflictingRows(ring, tableNumber) {
    const conflicts = ISO_SEALS_DATA.conflicts.filter(([page, table, code, dims]) =>
      table === tableNumber && (code === ring.code || (dims[0] === ring.d1 && dims[1] === ring.d2)));
    return conflicts.map(([page, table, code, dims, reference]) =>
      `<p class="note">Требует сверки: ${source(table, page)} — код ${code}, d₁ ${mm(dims[0])}. В DIN ISO 3601-1 для кода ${code} d₁ ${mm(reference[0])}. Спорная строка исключена из расчёта.</p>`
    ).join('');
  }

  function radialResult(ring, ringClass, type) {
    const mode = el('isoMode').value;
    const options = isoSealHousingOptions(ring.code, ringClass, type, mode);
    const size = el('isoSize');
    const previous = size.value;
    el('isoSizeControl').hidden = ringClass !== 'B' || !options.length;
    size.innerHTML = options.map(option => `<option value="${option.bore}">${mm(option.bore)}</option>`).join('');
    if (options.some(option => String(option.bore) === previous)) size.value = previous;
    const conflicts = conflictingRows(ring, ISO_SEAL_TABLES[type][ringClass]);
    const option = options.find(item => String(item.bore) === size.value);
    if (!option) return '<p>В таблице ISO 3601-2 для этого класса, типоразмера и вида соединения канавка отсутствует.</p>' + conflicts;
    const backupCount = Number(el('isoBackup').value);
    const result = isoSealRadial(ring, type, option, backupCount);
    if (!result) return '<p>Для этого варианта численные пределы требуют сверки.</p>' + conflicts;

    const piston = type === 'piston';
    const details = ISO_SEAL_DETAILS[ring.d2];
    let warning = result.note ? '<p class="note">Сноска a: для табличной комбинации проверьте растяжение кольца или натяг по наружному диаметру. Может потребоваться нестандартное кольцо (прил. B).</p>' : '';
    if (!result.compression) warning += '<p class="note">Эффективное сжатие не вычислено: одно из значений S₁, S₂ вне диапазона формул (5) и (6), от 0 до менее 25 %.</p>';
    const rows = [
      [piston ? 'Цилиндр d₄' : 'Отверстие направляющей d₁₀', field(result.bore, 'H8', result.hole)],
      [piston ? 'Поршень d₉' : 'Шток d₅', field(result.bore, 'f7', result.shaft)],
      [piston ? 'Диаметр дна канавки d₃' : 'Диаметр дна канавки d₆', field(result.groove, result.field, result.bounds)],
      [`Ширина канавки ${['b₁', 'b₂', 'b₃'][backupCount]}`, range(result.width)],
      ['Глубина канавки h', range(result.machinedDepth)],
      ['Глубина до сопряжённой поверхности t', range(result.depth)],
      ['Радиальный зазор g', range(result.clearance)],
      ['Растяжение S₁ / S₂', number(result.stretch[1], 2) + ' / ' + number(result.stretch[0], 2) + ' %'],
      ['Эффективное сжатие', result.compression ? range(result.compression, '%', 2) : '—']
    ];
    if (result.rodInterference) rows.push(['Натяг кольца по наружному диаметру', range(result.rodInterference, '%', 2)]);
    if (details) rows.push(['Внутреннее скругление f', range(details.edge)],
      ['Минимальная заходная фаска z (15° / 20°)', details.chamfer.map(mm).join(' / ')]);
    return table(rows) + warning + conflicts + notes(
      `<p>${source(result.table, result.page)}. Табл. 2, рис. ${piston ? 6 : 7}. Глубина t и сжатие — пп. 5.6 и 6.1.${piston ? '1' : '2'}.</p>` +
      fitNote + '<p>Рабочее давление, материал и объёмное заполнение канавки проверяются отдельно. Выбор числа защитных колец меняет ширину по таблице. Размеры самих защитных колец задаёт ISO 3601-4.</p>'
    );
  }

  function axialResult(ring, ringClass) {
    if (ringClass === 'B') return '<p>Торцевые канавки в табл. 7–8 приведены для промышленных колец класса A.</p>';
    const result = isoSealAxial(ring, ringClass, el('isoPressure').value, el('isoFluid').value);
    if (!result) return '<p>Для выбранного кольца и направления давления торцевая канавка в табл. 8 отсутствует.</p>';
    return table([
      ['Наружный диаметр d₇', result.internal ? field(result.diameter, result.field, result.bounds) : range(result.other) + ' · расчёт'],
      ['Внутренний диаметр d₈', result.internal ? range(result.other) + ' · расчёт' : field(result.diameter, result.field, result.bounds)],
      ['Ширина b₄', range(result.width)],
      ['Глубина h', range(result.depth)],
      ['Осевое сжатие по размерам', range(result.compression, '%', 2)],
      ['Внутреннее скругление f', range(result.edge)]
    ]) + (result.note ? '<p class="note">Сноска a: для газа или вакуума проверьте заполнение канавки. Может потребоваться нестандартное кольцо (прил. B).</p>' : '') +
      notes(`<p>${source(8, result.page)}, табл. 7, рис. 4, п. 6.1.3.1. Второй диаметр вычислен по опорному диаметру и удвоенной ширине b₄.</p>` + fitNote);
  }

  el('sealGostSystem').onclick = () => switchSystem(false);
  el('sealIsoSystem').onclick = () => switchSystem(true);
  el('isoRingTab').onclick = () => switchMode(false);
  el('isoGrooveTab').onclick = () => switchMode(true);
  el('isoList').onclick = event => {
    const row = event.target.closest('[data-iso-code]');
    if (!row) return;
    const ringClass = el('isoClass').value;
    const ring = isoSealRing(row.dataset.isoCode, ringClass);
    if (!ring) return;
    picked = {ring, ringClass};
    el('isoRingDetail').open = ringClass === 'aerospace';
    switchMode(true);
    el('isoGrooveTab').focus();
  };
  for (const id of ['isoClass', 'isoCode', 'isoDiameter', 'isoSection']) {
    el(id).oninput = () => { visible = pageSize; renderCatalogue(); };
  }
  for (const id of ['isoInstallation', 'isoMode', 'isoSize', 'isoBackup', 'isoPressure', 'isoFluid']) {
    el(id).onchange = renderGroove;
  }
  el('isoReset').onclick = () => {
    for (const id of ['isoCode', 'isoDiameter', 'isoSection']) el(id).value = '';
    visible = pageSize;
    renderCatalogue();
  };
  el('isoMore').onclick = () => { visible += pageSize; renderCatalogue(); };
})();
