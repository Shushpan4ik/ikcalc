// ISO 3601-2:2025, tables 2 and 7. Dimensions in millimetres.
const ISO_SEAL_DETAILS = {
  1.78: {liquid: 3.2, gas: 2.9, depth: 1.3, edge: [0.2, 0.4], chamfer: [1.1, 0.9]},
  2.62: {liquid: 4.0, gas: 3.6, depth: 2.0, edge: [0.2, 0.4], chamfer: [1.5, 1.1]},
  3.53: {liquid: 5.3, gas: 4.8, depth: 2.7, edge: [0.4, 0.8], chamfer: [1.8, 1.4]},
  5.33: {liquid: 7.6, gas: 7.0, depth: 4.2, edge: [0.4, 0.8], chamfer: [2.7, 2.1]},
  6.99: {liquid: 9.0, gas: 8.5, depth: 5.7, edge: [0.8, 1.2], chamfer: [3.6, 2.8]}
};

const ISO_SEAL_MODES = ['static', 'hydraulic', 'pneumatic'];
const ISO_SEAL_TABLES = {piston: {A: 3, B: 4}, rod: {A: 5, B: 6}};
const isoSealRound = (value, places = 6) => Number(value.toFixed(places));
const isoSealLimits = (value, lower, upper) =>
  [isoSealRound(value + lower), isoSealRound(value + upper)];
const isoSealField = (value, field) => {
  // One extra diameter interval is needed for the largest ISO 3601-2 entries.
  // ГОСТ 25347-2013 / ISO 286-2, tables 6, 20 and 22, >630 to 800 mm.
  if (value > 630 && value <= 800) {
    const extra = {H8: [0, 0.125], H9: [0, 0.2], h6: [-0.05, 0],
      h8: [-0.125, 0], h9: [-0.2, 0], f7: [-0.16, -0.08]}[field];
    return extra ? isoSealLimits(value, ...extra) : null;
  }
  const limits = sealTolerance(value, field);
  return limits ? [limits.min, limits.max] : null;
};
const isoSealDifference = (outer, inner) =>
  [isoSealRound((outer[0] - inner[1]) / 2), isoSealRound((outer[1] - inner[0]) / 2)];

function isoSealRing(code, ringClass) {
  const row = Object.hasOwn(ISO_SEALS_DATA.rings, code) ? ISO_SEALS_DATA.rings[code] : null;
  if (!row) return null;
  const [d1, d2, toleranceA, toleranceB, sectionTolerance, table, page] = row;
  const isAerospace = table >= 7;
  const tolerance = ringClass === 'B' ? toleranceB : toleranceA;
  if (isAerospace !== (ringClass === 'aerospace') || tolerance == null) return null;
  // Table 3 gives separate cross-section tolerances for A and B.
  const crossTolerance = table === 3 && ringClass === 'B' ? 0.09 : sectionTolerance;
  return {code, d1, d2, table, page, d1Limits: isoSealLimits(d1, -tolerance, tolerance),
    d2Limits: isoSealLimits(d2, -crossTolerance, crossTolerance)};
}

function isoSealReduction(stretch) {
  if (stretch < 0 || stretch >= 25) return null;
  return stretch <= 3 ? 0.01 + 1.06 * stretch - 0.1 * stretch ** 2
    : 0.56 + 0.59 * stretch - 0.0046 * stretch ** 2;
}

function isoSealCompression(ring, stretchSurface, depth) {
  // Formulae (1)–(4) pair like limits. Formulae (7)–(10) use S₂ for Cmin.
  const stretch = ring.d1Limits.map((value, i) => (stretchSurface[i] - value) * 100 / value);
  const [r2, r1] = stretch.map(isoSealReduction);
  if (r1 == null || r2 == null) return {stretch, compression: null};
  const effective = [ring.d2Limits[0] * (1 - r2 / 100), ring.d2Limits[1] * (1 - r1 / 100)];
  return {stretch, compression: effective.map((value, i) => (value - depth[1 - i]) * 100 / value)};
}

function isoSealHousingOptions(code, ringClass, type, mode) {
  const table = ISO_SEAL_TABLES[type]?.[ringClass];
  const modeIndex = ISO_SEAL_MODES.indexOf(mode);
  if (!table || modeIndex < 0) return [];
  return ISO_SEALS_DATA.housing[table].flatMap(row => {
    if (row[0] !== code) return [];
    const metric = table === 4 || table === 6;
    const dims = metric ? [row[2], row[3 + modeIndex], type === 'piston' ? 'h9' : 'H9']
      : row[2 + modeIndex];
    if (!dims || dims[1] == null) return [];
    return [{table, page: row[1], bore: dims[0], groove: dims[1], field: dims[2],
      widths: row.slice(metric ? 6 : 5, metric ? 9 : 8), note: metric && row[9]}];
  });
}

function isoSealRadial(ring, type, option, backupCount) {
  if (![0, 1, 2].includes(backupCount)) return null;
  const bounds = isoSealField(option.groove, option.field);
  const hole = isoSealField(option.bore, 'H8');
  const shaft = isoSealField(option.bore, 'f7');
  if (!bounds || !hole || !shaft) return null;
  const piston = type === 'piston';
  const depth = piston ? isoSealDifference(hole, bounds) : isoSealDifference(bounds, shaft);
  const machinedDepth = piston ? isoSealDifference(shaft, bounds) : isoSealDifference(bounds, hole);
  const clearance = isoSealDifference(hole, shaft);
  const width = isoSealLimits(option.widths[backupCount], 0, 0.25);
  const compression = isoSealCompression(ring, piston ? bounds : shaft, depth);
  const rodInterference = piston ? null : [
    (ring.d1Limits[0] + 2 * ring.d2Limits[0] - bounds[1]) * 100 / bounds[1],
    (ring.d1Limits[1] + 2 * ring.d2Limits[1] - bounds[0]) * 100 / bounds[0]
  ];
  return {...option, bounds, hole, shaft, depth, machinedDepth, clearance, width, ...compression, rodInterference};
}

function isoSealAxial(ring, ringClass, pressure, fluid) {
  if (ringClass !== 'A' || !['internal', 'external'].includes(pressure) || !['liquid', 'gas'].includes(fluid)) return null;
  const row = ISO_SEALS_DATA.housing[8].find(item => item[0] === ring.code);
  const details = ISO_SEAL_DETAILS[ring.d2];
  const internal = pressure === 'internal';
  const diameter = row?.[internal ? 2 : 3];
  if (!details || diameter == null) return null;
  const field = internal ? 'H9' : 'h9';
  const bounds = isoSealField(diameter, field);
  if (!bounds) return null;
  const width = isoSealLimits(details[fluid], 0, 0.2);
  const depth = isoSealLimits(details.depth, 0, 0.1);
  const other = internal
    ? [bounds[0] - 2 * width[1], bounds[1] - 2 * width[0]]
    : [bounds[0] + 2 * width[0], bounds[1] + 2 * width[1]];
  const compression = ring.d2Limits.map((value, i) => (value - depth[1 - i]) * 100 / value);
  return {diameter, field, bounds, compression, other: other.map(value => isoSealRound(value)), width, depth,
    internal, edge: details.edge, note: internal && fluid === 'gas' && row[4], page: row[1]};
}
