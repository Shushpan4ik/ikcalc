const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({assert});
for (const name of ['seals-tolerances', 'seals-iso-data', 'seals-iso']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', name + '.js'), 'utf8'), context);
}

vm.runInContext(`
  const equal = (actual, expected) => assert.equal(JSON.stringify(actual), JSON.stringify(expected));
  const near = (actual, expected, tolerance = 0.01) => assert.ok(Math.abs(actual - expected) < tolerance);

  assert.equal(Object.keys(ISO_SEALS_DATA.rings).length, 709);
  const a = isoSealRing('010', 'A');
  equal(a.d1Limits, [5.94, 6.2]);
  equal(a.d2Limits, [1.7, 1.86]);
  equal(isoSealRing('109', 'A').d2Limits, [2.54, 2.7]);
  equal(isoSealRing('109', 'B').d2Limits, [2.53, 2.71]);
  equal(isoSealRing('B0045', 'aerospace').d2Limits, [2.56, 2.74]);
  assert.equal(isoSealRing('B0045', 'B'), null);

  // ISO 3601-2, 5.6.2.3 worked example and formula branch limits.
  near(isoSealReduction(2.5), 2.035);
  near(isoSealReduction(3), 2.29);
  near(isoSealReduction(5), 3.395);
  assert.equal(isoSealReduction(-0.1), null);
  assert.equal(isoSealReduction(25), null);

  const pistonOption = isoSealHousingOptions('010', 'A', 'piston', 'hydraulic')[0];
  const piston = isoSealRadial(a, 'piston', pistonOption, 0);
  equal([piston.bore, piston.groove, piston.field], [8.93, 6.24, 'h6']);
  equal(piston.depth, [1.345, 1.3605]);
  equal(piston.machinedDepth, [1.331, 1.343]);
  equal(piston.clearance, [0.0065, 0.025]);
  near(piston.compression[0], 17.205);
  near(piston.compression[1], 27.213);
  equal(isoSealRadial(a, 'piston', pistonOption, 2).width, [5.6, 5.85]);

  const rod = isoSealRadial(a, 'rod', isoSealHousingOptions('010', 'A', 'rod', 'static')[0], 0);
  equal([rod.bore, rod.groove, rod.field], [6.3, 9, 'H9']);
  equal(rod.depth, [1.3565, 1.382]);
  near(rod.compression[0], 15.57);
  near(rod.compression[1], 26.109);
  const metric = isoSealHousingOptions('109', 'B', 'piston', 'hydraulic')[0];
  equal([metric.table, metric.bore, metric.groove], [4, 12, 7.8]);
  assert.equal(isoSealHousingOptions('119', 'B', 'piston', 'static').some(option => option.note), true);
  assert.equal(isoSealHousingOptions('013', 'B', 'rod', 'static')[0].table, 6);
  assert.equal(isoSealField(630, 'H8')[1], 630.11);
  equal(isoSealField(631, 'f7'), [630.84, 630.92]);

  const axial = isoSealAxial(a, 'A', 'internal', 'gas');
  equal(axial.bounds, [9.63, 9.666]);
  equal(axial.other, [3.43, 3.866]);
  equal(axial.width, [2.9, 3.1]);
  equal(axial.depth, [1.3, 1.4]);
  assert.equal(axial.note, true);
  equal(isoSealAxial(a, 'A', 'external', 'liquid').other, [12.484, 12.92]);
  assert.equal(isoSealAxial(a, 'B', 'external', 'liquid'), null);

  // Unassigned or contradictory rows are excluded without inferring replacements.
  assert.equal(isoSealRing('051', 'A'), null);
  assert.equal(isoSealHousingOptions('385', 'A', 'piston', 'static').length, 0);
  assert.equal(isoSealHousingOptions('384', 'A', 'piston', 'static').length, 1);
  assert.equal(isoSealHousingOptions('133', 'B', 'rod', 'static').some(row => row.bore === 45), false);
  assert.equal(isoSealHousingOptions('013', 'A', 'piston', 'pneumatic').length, 0);

  const counts = {3:345, 4:133, 5:134, 6:136, 8:346};
  for (const [table, rows] of Object.entries(ISO_SEALS_DATA.housing)) {
    assert.equal(rows.length, counts[table]);
    for (const [code] of rows) assert.ok(isoSealRing(code, 'A'));
  }
  for (const code of Object.keys(ISO_SEALS_DATA.rings)) {
    for (const type of ['rod', 'piston']) {
      for (const ringClass of ['A', 'B']) {
        for (const mode of ISO_SEAL_MODES) {
          for (const option of isoSealHousingOptions(code, ringClass, type, mode)) {
            const result = isoSealRadial(isoSealRing(code, ringClass), type, option, 0);
            assert.ok(result && result.depth[0] > 0 && result.machinedDepth[0] > 0, code + ' ' + type);
            assert.ok(result.width[0] > 0 && result.clearance[0] > 0);
          }
        }
      }
    }
  }
`, context);
console.log('PASS: ISO catalogue, classes, table coverage, tolerances, piston/rod/axial calculations, unavailable and conflicting rows.');
