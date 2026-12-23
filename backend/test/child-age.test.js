import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertBirthday } from '../family/services/childAge.js';

const today = new Date(2026, 11, 23); // December 2026

test('birthday: optional, ages 10 to 18, lenient in the birthday month', () => {
  for (const [month, year] of [[null, null], [3, 2014], [12, 2016], [1, 2016], [1, 2008], [12, 2007]]) {
    assert.doesNotThrow(() => assertBirthday(month, year, today), `${month}/${year}`);
  }
  for (const [month, year] of [[1, 2017], [11, 2007], [3, 2006], [13, 2014], [3, null]]) {
    assert.throws(() => assertBirthday(month, year, today), { status: 400 }, `${month}/${year}`);
  }
});
