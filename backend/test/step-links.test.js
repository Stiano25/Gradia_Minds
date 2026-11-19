import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_STEPS } from '../engine/skillMap/index.js';

test('needs and uses partition buildsOn exactly, with no overlap', () => {
  for (const s of SKILL_STEPS) {
    assert.ok(Array.isArray(s.needs) && Array.isArray(s.uses), `${s.id} missing needs/uses`);
    assert.equal(s.needs.filter((id) => s.uses.includes(id)).length, 0, `${s.id} overlap`);
    assert.deepEqual([...s.needs, ...s.uses].sort(), [...s.buildsOn].sort(), s.id);
  }
});
