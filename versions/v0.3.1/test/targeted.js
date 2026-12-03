// Targeted regression tests for EvoLife 0.3.1. Run: node test/targeted.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../src/engine.js');
const E = Evo;
function test(name, fn) { fn(); console.log('PASS', name); }

test('founders receive bounded toxin genes', () => {
  const w = E.createWorld(20261129, { initial: 40 });
  for (const o of w.organisms) {
    assert(Number.isFinite(o.detox) && o.detox >= 0 && o.detox <= 1);
    assert(Number.isFinite(o.toxinMetabolism) && o.toxinMetabolism >= 0 && o.toxinMetabolism <= 1);
  }
});

test('detox reduces toxin damage and metabolism can yield net energy', () => {
  const vulnerable = E.toxinResponse({ tolerance: 0, detox: 0, toxinMetabolism: 0, efficiency: 1 });
  const adapted = E.toxinResponse({ tolerance: 1, detox: 1, toxinMetabolism: 1, efficiency: 1 });
  assert(adapted.healthDamage < vulnerable.healthDamage);
  assert(adapted.energyGain > adapted.energyCost);
  assert.equal(adapted.healthDamage, 0);
});

test('new toxin traits are inherited and survive save/load', () => {
  const w = E.createWorld(77, { initial: 2, mut: { scale: 0 } });
  const p = w.organisms[0]; p.detox = 0.77; p.toxinMetabolism = 0.88;
  const child = E.reproduce(w, p); w.organisms.push(child);
  assert.equal(child.detox, 0.77); assert.equal(child.toxinMetabolism, 0.88);
  const loaded = E.load(E.serialize(w));
  const copy = loaded.organisms.find(o => o.id === child.id);
  assert.equal(copy.detox, 0.77); assert.equal(copy.toxinMetabolism, 0.88);
});

test('old 0.3 saves upgrade with safe zero defaults', () => {
  const fixture = fs.readFileSync(path.join(__dirname, 'legacy-0.3-save.json'), 'utf8');
  const upgraded = E.load(fixture);
  assert.equal(upgraded.version, '0.3.1');
  assert(upgraded.organisms.every(o => o.detox === 0 && o.toxinMetabolism === 0));
});

test('12,000-step seeded run remains numerically and genetically valid', () => {
  const w = E.createWorld(2026);
  for (let i = 0; i < 12000 && w.organisms.length; i++) E.step(w);
  assert.equal(w.age, 12000);
  assert(w.organisms.length > 0);
  for (const o of w.organisms) {
    assert([o.energy, o.health, o.x, o.y, o.z, o.detox, o.toxinMetabolism].every(Number.isFinite));
    assert.deepEqual(E.validateGenome(o.genome), []);
  }
  console.log(`  Resultado: población ${w.organisms.length}, generación ${w.maxGen}, nacimientos ${w.births}, sin estados/genomas inválidos`);
});
