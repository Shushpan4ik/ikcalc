// ГОСТ 6357-81, table 2, both preferred and secondary size rows.
// Columns: size, pitch, TPI, d=D, d2=D2, d1=D1. Millimetres.
// The rounded tabulated pitch is the standard's calculation input (table 1 note).
const GOST_PIPE_ROWS = [
  ['1/16', .907, 28, 7.723, 7.142, 6.561],
  ['1/8', .907, 28, 9.728, 9.147, 8.566],
  ['1/4', 1.337, 19, 13.157, 12.301, 11.445],
  ['3/8', 1.337, 19, 16.662, 15.806, 14.950],
  ['1/2', 1.814, 14, 20.955, 19.793, 18.631],
  ['5/8', 1.814, 14, 22.911, 21.749, 20.587],
  ['3/4', 1.814, 14, 26.441, 25.279, 24.117],
  ['7/8', 1.814, 14, 30.201, 29.039, 27.877],
  ['1', 2.309, 11, 33.249, 31.770, 30.291],
  ['1 1/8', 2.309, 11, 37.897, 36.418, 34.939],
  ['1 1/4', 2.309, 11, 41.910, 40.431, 38.952],
  ['1 3/8', 2.309, 11, 44.323, 42.844, 41.365],
  ['1 1/2', 2.309, 11, 47.803, 46.324, 44.845],
  ['1 3/4', 2.309, 11, 53.746, 52.267, 50.788],
  ['2', 2.309, 11, 59.614, 58.135, 56.656],
  ['2 1/4', 2.309, 11, 65.710, 64.231, 62.752],
  ['2 1/2', 2.309, 11, 75.184, 73.705, 72.226],
  ['2 3/4', 2.309, 11, 81.534, 80.055, 78.576],
  ['3', 2.309, 11, 87.884, 86.405, 84.926],
  ['3 1/4', 2.309, 11, 93.980, 92.501, 91.022],
  ['3 1/2', 2.309, 11, 100.330, 98.851, 97.372],
  ['3 3/4', 2.309, 11, 106.680, 105.201, 103.722],
  ['4', 2.309, 11, 113.030, 111.551, 110.072],
  ['4 1/2', 2.309, 11, 125.730, 124.251, 122.772],
  ['5', 2.309, 11, 138.430, 136.951, 135.472],
  ['5 1/2', 2.309, 11, 151.130, 149.651, 148.172],
  ['6', 2.309, 11, 163.830, 162.351, 160.872],
];

// Table 1: H, H1, H/6, R.
const GOST_PIPE_PROFILE = {
  28: [.871165, .580777, .145194, .124557],
  19: [1.284176, .856117, .214029, .183609],
  14: [1.742331, 1.161553, .290389, .249115],
  11: [2.217774, 1.478515, .369629, .317093],
};

const GOST_PIPE_THREADS = GOST_PIPE_ROWS.map((row, index) => {
  const [size, pitch, tpi, major, middle, minor] = row;
  // Table 3 and table 5, converted from micrometres to millimetres.
  const [majorTolerance, pitchA, pitchB, minorTolerance] = index < 2
    ? [.214, .107, .214, .282]
    : index < 4 ? [.250, .125, .250, .445]
    : index < 8 ? [.284, .142, .284, .541]
    : index < 15 ? [.360, .180, .360, .640]
    : [.434, .217, .434, .640];
  const fields = {};
  for (const [field, pitchTolerance] of [['A', pitchA], ['B', pitchB]]) {
    fields[field] = {
      external: {
        major: [major - majorTolerance, major],
        pitch: middle == null ? null : [middle - pitchTolerance, middle],
        minor: [null, minor],
      },
      internal: {
        major: [major, null],
        pitch: middle == null ? null : [middle, middle + pitchTolerance],
        minor: [minor, minor + minorTolerance],
      },
    };
  }
  const engagement = index < 2 ? [4, 12] : index < 4 ? [5, 16]
    : index < 8 ? [7, 22] : index < 12 ? [10, 30]
    : index < 19 ? [12, 36] : [13, 40];
  return {
    id: 'GOST_6357_G_' + size.replaceAll(' ', '_').replace('/', '-'),
    system: 'PIPE_GOST', series: 'G', designation: 'G ' + size, size,
    source: 'ГОСТ 6357-81', angle: 55, taper: false,
    pitch_mm: pitch, tpi, diameter_mm: major,
    basic: {d2: middle, d1: minor},
    fields, engagement,
    primary: ['1/16','1/8','1/4','3/8','1/2','3/4','1','1 1/4','1 1/2','2','2 1/2','3','3 1/2','4','5','6'].includes(size),
  };
});

function gostPipeMeasure(thread, side) {
  const kind = side === 'external' ? 'major' : 'minor';
  const limits = thread.fields.A[side][kind];
  return {ref: (limits[0] + limits[1]) / 2, range: limits};
}

function gostPipeCell(thread, side, kind) {
  return ['A', 'B'].map(field => {
    const limits = thread.fields[field][side][kind];
    return '<b>' + field + '</b> ' + (limits ? pipeBetween(...limits) : '—');
  }).join('<br>');
}

function gostPipeBadges(thread, diameter, side) {
  const kind = side === 'external' ? 'major' : 'minor';
  return ['A', 'B'].map(field => {
    const [min, max] = thread.fields[field][side][kind];
    const ok = diameter >= min && diameter <= max;
    return '<span class="badge ' + (ok ? 'yes' : 'no') + '">' + field + ' ' + (ok ? '✓' : '—') + '</span>';
  }).join('');
}

function gostPipeDetail(thread) {
  const [h, h1, h6, radius] = GOST_PIPE_PROFILE[thread.tpi];
  const figure = standardDiagram('assets/threads/gost-6357-81-fig-1.png', 544, 651,
    'ГОСТ 6357-81', 'черт. 1, стр. 1 (стр. 57 сборника)', 'Номинальный профиль трубной цилиндрической резьбы G, 55°');
  const basics = [
    ['d = D', thread.diameter_mm],
    ['d₂ = D₂', thread.basic.d2],
    ['d₁ = D₁', thread.basic.d1],
    ['P · шаг по таблице 1', thread.pitch_mm],
    ['H · исходный треугольник', h],
    ['H₁ · рабочая высота', h1],
    ['H/6', h6],
    ['R · радиус закругления', radius],
  ];
  const dimensions = '<table class="dtable"><tbody>' + basics.map(([name, value]) =>
    '<tr><th scope="row">' + name + '</th><td>' + fmt(value, 6) + ' мм</td></tr>').join('') + '</tbody></table>';
  const toleranceRows = ['external', 'internal'].map(side => {
    const labels = side === 'external' ? ['d', 'd₂', 'd₁'] : ['D', 'D₂', 'D₁'];
    return '<h3>' + (side === 'external' ? 'Наружная резьба' : 'Внутренняя резьба') +
      '</h3><div style="overflow:auto"><table class="dtable"><tr><th>Класс</th>' +
      labels.map(name => '<th>' + name + ', мм</th>').join('') + '</tr>' +
      ['A', 'B'].map(field => '<tr><th scope="row">' + field + '</th>' +
        ['major','pitch','minor'].map(kind => {
          const limits = thread.fields[field][side][kind];
          return '<td>' + (limits ? pipeBetween(...limits) : '—') + '</td>';
        }).join('') + '</tr>').join('') + '</table></div>';
  }).join('');
  const toleranceNote = '<p>Допуски по таблице 3: T<sub>d</sub> = ' + fmt(thread.fields.A.external.major[1] - thread.fields.A.external.major[0], 3) +
    ' мм; T<sub>d₂</sub> = T<sub>D₂</sub>: A — ' + fmt(thread.fields.A.external.pitch[1] - thread.fields.A.external.pitch[0], 3) +
    ' мм, B — ' + fmt(thread.fields.B.external.pitch[1] - thread.fields.B.external.pitch[0], 3) +
    ' мм; T<sub>D₁</sub> = ' + fmt(thread.fields.A.internal.minor[1] - thread.fields.A.internal.minor[0], 3) + ' мм.</p>';
  const sourceNote = thread.size === '3 1/4'
    ? '<p class="note">Для G 3¼ допуск D₂ класса A равен 0,217 мм: таблица 3 скана и верхнее отклонение +217 мкм в таблице 5. Значение 214 мкм в отдельных HTML-копиях не соответствует этим таблицам.</p>' : '';
  const conflict = thread.size === '3'
    ? '<p class="note">Средний диаметр G 3 подтверждён: d₂ = D₂ = 86,405 мм. В исходном PDF допущена опечатка 85,405 мм. Основание — письмо Росстандарта от 27.12.2019 № 3086-ОГ/03, приведённое в <a href="https://normadocs.ru/gost_6357-81" target="_blank" rel="noopener">примечании к таблице 2 ГОСТ 6357-81</a>. Допуски среднего диаметра по таблицам 3 и 5: A — 0,217 мм, B — 0,434 мм.</p>'
    : '';
  return '<div class="detailTop"><div><span class="tag">ГОСТ · G</span><h2>' + thread.designation +
    '</h2></div></div><p>Цилиндрическая резьба · 55° · ' + thread.tpi + ' TPI · ' +
    (thread.primary ? 'Ряд 1' : 'Ряд 2') + '</p>' + figure +
    '<h3>Основные размеры · таблицы 1–2</h3>' + dimensions +
    conflict + '<h3>Предельные размеры · таблицы 3 и 5</h3>' + toleranceRows + toleranceNote + sourceNote +
    '<p class="note">Для наружного d₁ установлена только верхняя граница, для внутреннего D — только нижняя (§§ 3.2, 3.7). Классы A и B относятся к среднему диаметру. Проверка одного наружного или внутреннего диаметра не определяет класс точности.</p>' +
    '<p>Длина свинчивания N свыше ' + thread.engagement[0] + ' до ' + thread.engagement[1] +
    ' мм включительно. L свыше ' + thread.engagement[1] + ' мм (табл. 4). Для соединения с наружной конической резьбой по ГОСТ 6211 внутренняя G должна иметь класс A (§ 3.6).</p>' +
    '<p class="source"><a href="https://normadocs.ru/gost_6357-81" target="_blank" rel="noopener">ГОСТ 6357-81 · таблицы 1–5</a> · черт. 1, стр. 1–5. Размеры и предельные отклонения сверены со сканом стандарта и <a href="https://files.stroyinf.ru/Data2/1/4294823/4294823141.htm" target="_blank" rel="noopener">второй публикацией таблиц</a>. Учтена <a href="https://files.stroyinf.ru/Data1/33/33558/index13261.htm" target="_blank" rel="noopener">поправка ИУС № 5-2008</a> к обозначению класса B в табл. 3.</p>';
}
