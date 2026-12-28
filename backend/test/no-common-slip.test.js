import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NO_COMMON_SLIP } from '../../frontend/src/pages/learner/player/noCommonSlip.ts';

test('every question left without a common slip still exists', () => {
  const missing = [...NO_COMMON_SLIP].filter((key) => {
    const [node, prompt] = [key.slice(0, key.indexOf('|')), key.slice(key.indexOf('|') + 1)];
    const data = JSON.parse(fs.readFileSync(new URL(`../../frontend/public/player-data/${node}.json`, import.meta.url), 'utf8'));
    return !data.weDo.some((w) => w.prompt === prompt);
  });
  assert.deepEqual(missing, []);
});
