import test from 'node:test';
import assert from 'node:assert/strict';
import { parseParentWeeklyTargetDays } from '../config/parentWeeklyReport.js';
import {
  shapeActionForParent,
  swahiliFamilyLabel
} from '../parent/services/parentWeeklyReportShape.js';

test('parent weekly target defaults to 4 and can be overridden', () => {
  assert.equal(parseParentWeeklyTargetDays(undefined), 4);
  assert.equal(parseParentWeeklyTargetDays(''), 4);
  assert.equal(parseParentWeeklyTargetDays('abc'), 4);
  assert.equal(parseParentWeeklyTargetDays('0'), 4);
  assert.equal(parseParentWeeklyTargetDays('-2'), 4);
  assert.equal(parseParentWeeklyTargetDays('5'), 5);
  assert.equal(parseParentWeeklyTargetDays(' 7 '), 7);
});

test('parent action response has no before/after result or raw counts', () => {
  const shaped = shapeActionForParent({
    id: 'a1',
    family_name: 'Fractions',
    focus_name: 'equivalent fractions',
    action_en: 'Ask Kim to explain one answer.',
    action_sw: 'Muulize Kim aeleze jibu moja.',
    shown_at: '2026-11-30T09:00:00.000Z',
    response: 'we_did_it',
    tapped_at: '2026-11-30T10:00:00.000Z',
    baseline_correct: 3,
    baseline_total: 5
  });

  assert.deepEqual(Object.keys(shaped).sort(), [
    'familyName',
    'focusName',
    'id',
    'response',
    'shownAt',
    'tappedAt',
    'text'
  ]);
  assert.equal('effect' in shaped, false);
  assert.equal('before' in shaped, false);
  assert.equal('after' in shaped, false);
  assert.equal('baseline_correct' in shaped, false);
  assert.equal('baseline_total' in shaped, false);
});

test('family name in Kiswahili falls back to English when the Kiswahili name is empty', () => {
  // Concept-brain family IDs have an empty Kiswahili name, so use the English name.
  assert.equal(swahiliFamilyLabel('FRAC', 'Some old label'), 'Fractions');
  assert.equal(swahiliFamilyLabel('POW', 'Powers (old)'), 'Powers and roots');
  // Old family IDs are not in the concept brain, so keep the name we already had.
  assert.equal(swahiliFamilyLabel('step:addition', 'Addition'), 'Addition');
  assert.equal(swahiliFamilyLabel('some-uuid', 'Other learning'), 'Other learning');
});
