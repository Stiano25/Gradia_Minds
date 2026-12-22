import test from 'node:test';
import assert from 'node:assert/strict';

// The Supabase config refuses to load without these. No request is ever made: every database call is faked.
process.env.SUPABASE_URL ||= 'http://localhost:54321';
process.env.SUPABASE_ANON_KEY ||= 'test-anon-key';
process.env.FRONTEND_URL = 'http://localhost:5173';

const {
  answerTogetherTime, getTogetherTime, nextSessionAt, saveTogetherTime, stopTogetherTime,
  togetherRemindersEnabled, usualPractiseTime, validateTogetherSlot
} = await import('../parent/services/togetherTimeService.js');
const { queueTogetherTimeReminders } = await import('../whatsapp/schedulerService.js');

/** A tiny in-memory stand-in for the Supabase query builder. */
const fakeDb = (tables, { missing = false } = {}) => ({
  tables,
  from(name) {
    const filters = [];
    let update = null;
    let insert = null;
    let order = null;
    let limit = null;
    const rows = () => (tables[name] ||= []);
    const run = () => {
      if (missing && name === 'parent_together_times') {
        return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.parent_together_times'" } };
      }
      if (insert) {
        const open = (row) => (row.closed_at ?? null) === null;
        if (rows().some((r) => open(r) && r.parent_id === insert.parent_id && r.child_id === insert.child_id)) {
          return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "parent_together_one_open"' } };
        }
        const row = { id: `row-${rows().length + 1}`, ...insert };
        rows().push(row);
        return { data: [{ ...row }], error: null };
      }
      let found = rows().filter((row) => filters.every((filter) => filter(row)));
      if (update) found.forEach((row) => Object.assign(row, update));
      if (order) found = [...found].sort((a, b) => String(a[order.key]).localeCompare(String(b[order.key])) * (order.ascending ? 1 : -1));
      return { data: found.slice(0, limit ?? found.length).map((row) => ({ ...row })), error: null };
    };
    const one = () => {
      const { data, error } = run();
      return Promise.resolve({ data: data?.[0] || null, error });
    };
    const query = {
      select: () => query,
      order: (key, { ascending = true } = {}) => { order = { key, ascending }; return query; },
      limit: (count) => { limit = count; return query; },
      eq: (key, value) => { filters.push((r) => r[key] === value); return query; },
      is: (key, value) => { filters.push((r) => (r[key] ?? null) === value); return query; },
      gte: (key, value) => { filters.push((r) => r[key] >= value); return query; },
      lte: (key, value) => { filters.push((r) => r[key] <= value); return query; },
      update: (values) => { update = values; return query; },
      lt: (key, value) => { filters.push((r) => r[key] < value); return query; },
      insert: (values) => { insert = values; return query; },
      single: one,
      maybeSingle: one,
      then: (resolve, reject) => Promise.resolve(run()).then(resolve, reject)
    };
    return query;
  }
});

const linked = (db) => async (parentId, childId) => {
  if (parentId !== 'p1' || childId !== 'c1') throw Object.assign(new Error('Child is not linked to this parent'), { status: 404 });
  return { db };
};

test('slot validation accepts 15-minute steps only', () => {
  assert.deepEqual(validateTogetherSlot({ weekday: 3, time: '16:30' }), { weekday: 3, time: '16:30' });
  for (const bad of [{ weekday: 7, time: '16:30' }, { weekday: '3', time: '16:30' }, { weekday: 3, time: '16:20' },
    { weekday: 3, time: '24:00' }, { weekday: 3 }, {}]) {
    assert.throws(() => validateTogetherSlot(bad), { status: 400 });
  }
});

test('next session crosses the week boundary in Nairobi and needs 30 minutes notice', () => {
  // Sunday 27 Dec 2026, 23:00 in Nairobi.
  const sunday = new Date('2026-12-27T20:00:00Z');
  assert.equal(nextSessionAt(0, '07:00', sunday).toISOString(), '2026-12-28T04:00:00.000Z');
  // Sunday 22:30 UTC is already Monday 01:30 in Nairobi.
  assert.equal(nextSessionAt(0, '07:00', new Date('2026-12-27T22:30:00Z')).toISOString(), '2026-12-28T04:00:00.000Z');
  // Thursday 16:15 in Nairobi: 16:30 today is too close, 16:45 is fine.
  const thursday = new Date('2026-12-24T13:15:00Z');
  assert.equal(nextSessionAt(3, '16:30', thursday).toISOString(), '2026-12-31T13:30:00.000Z');
  assert.equal(nextSessionAt(3, '16:45', thursday).toISOString(), '2026-12-24T13:45:00.000Z');
});

test('usual time needs 3 different days and is the rounded Nairobi median', () => {
  assert.equal(usualPractiseTime(['2026-12-20T13:00:00Z', '2026-12-20T14:00:00Z', '2026-12-21T13:00:00Z']), null);
  assert.equal(usualPractiseTime(['2026-12-19T13:10:00Z', '2026-12-20T13:25:00Z', '2026-12-21T17:00:00Z']), '16:30');
});

test('a parent cannot read, set or answer for a child who is not theirs', async () => {
  const db = fakeDb({});
  const deps = { checkLink: linked(db) };
  await assert.rejects(getTogetherTime('p1', 'other', deps), { status: 404 });
  await assert.rejects(saveTogetherTime('p2', 'c1', { weekday: 1, time: '10:00' }, deps), { status: 404 });
  await assert.rejects(answerTogetherTime('p2', 'c1', { outcome: 'happened' }, deps), { status: 404 });
  assert.deepEqual(db.tables, {});
});

test('save, then answer only after the time has passed, and only once', async () => {
  const db = fakeDb({});
  const now = new Date('2026-12-22T09:00:00Z');
  const deps = { checkLink: linked(db), now };
  const { slot } = await saveTogetherTime('p1', 'c1', { weekday: 3, time: '16:30' }, deps);
  assert.equal(slot.nextSessionAt, '2026-12-24T13:30:00.000Z');
  await assert.rejects(answerTogetherTime('p1', 'c1', { outcome: 'happened' }, deps), { status: 409 });

  const later = { ...deps, now: new Date('2026-12-24T14:00:00Z') };
  await assert.rejects(answerTogetherTime('p1', 'c1', { outcome: 'happened', obstacle: 'forgot' }, later), { status: 400 });
  await assert.rejects(answerTogetherTime('p1', 'c1', { outcome: 'did_not_happen', obstacle: 'lazy' }, later), { status: 400 });
  const answered = await answerTogetherTime('p1', 'c1', { outcome: 'did_not_happen', obstacle: 'forgot' }, later);
  assert.equal(answered.slot.outcome, null);
  assert.equal(db.tables.parent_together_times[0].outcome, 'did_not_happen');
  assert.equal(db.tables.parent_together_times[0].obstacle, 'forgot');
  await assert.rejects(answerTogetherTime('p1', 'c1', { outcome: 'happened' }, later), { status: 409 });

});

// Thursday 24 Dec 2026, 16:30 in Nairobi, picked on the Tuesday before.
const picked = async () => {
  const db = fakeDb({});
  const at = (iso) => ({ checkLink: linked(db), now: new Date(iso) });
  await saveTogetherTime('p1', 'c1', { weekday: 3, time: '16:30' }, at('2026-12-22T09:00:00Z'));
  return { db, at, rows: () => db.tables.parent_together_times };
};

test('answering opens next week, and the answer survives it and a new pick', async () => {
  const { at, rows } = await picked();
  const { slot } = await answerTogetherTime('p1', 'c1', { outcome: 'happened' }, at('2026-12-24T14:00:00Z'));
  assert.equal(slot.nextSessionAt, '2026-12-31T13:30:00.000Z');
  assert.equal(slot.outcome, null);
  assert.equal(rows().length, 2);
  await saveTogetherTime('p1', 'c1', { weekday: 4, time: '17:00' }, at('2026-12-25T09:00:00Z'));
  await answerTogetherTime('p1', 'c1', { outcome: 'did_not_happen', obstacle: 'no_time' }, at('2026-12-25T15:00:00Z'));
  assert.deepEqual(rows().map((row) => row.outcome ?? null), ['happened', 'did_not_happen', null]);
});

test('an unanswered session can be answered for 3 days', async () => {
  const { at, rows } = await picked();
  const late = at('2026-12-27T13:30:00Z');
  assert.equal((await getTogetherTime('p1', 'c1', late)).slot.nextSessionAt, '2026-12-24T13:30:00.000Z');
  await answerTogetherTime('p1', 'c1', { outcome: 'happened' }, late);
  assert.equal(rows()[0].outcome, 'happened');
});

test('after 3 days it is closed without an answer and missed weeks are skipped', async () => {
  const { at, rows } = await picked();
  await assert.rejects(answerTogetherTime('p1', 'c1', { outcome: 'happened' }, at('2026-12-27T14:00:00Z')), { status: 409 });
  const { slot } = await getTogetherTime('p1', 'c1', at('2027-01-12T09:00:00Z'));
  assert.equal(slot.nextSessionAt, '2027-01-14T13:30:00.000Z');
  assert.equal(rows().length, 2);
  assert.ok(rows()[0].closed_at);
  assert.equal(rows()[0].outcome, undefined);
});

test('a new pick updates a future session in place and replaces a passed one', async () => {
  const { at, rows } = await picked();
  rows()[0].reminded_at = '2026-12-22T09:00:00.000Z';
  await saveTogetherTime('p1', 'c1', { weekday: 4, time: '17:00' }, at('2026-12-23T09:00:00Z'));
  assert.equal(rows().length, 1);
  assert.equal(rows()[0].next_session_at, '2026-12-25T14:00:00.000Z');
  assert.equal(rows()[0].reminded_at, null);
  await saveTogetherTime('p1', 'c1', { weekday: 0, time: '10:00' }, at('2026-12-26T09:00:00Z'));
  assert.equal(rows().length, 2);
  assert.ok(rows()[0].closed_at);
  assert.equal(rows()[0].next_session_at, '2026-12-25T14:00:00.000Z');
});

test('with history but no open session, reading opens the next one', async () => {
  const { at, rows } = await picked();
  rows()[0].closed_at = '2026-12-24T14:00:00.000Z';
  const { slot } = await getTogetherTime('p1', 'c1', at('2026-12-25T09:00:00Z'));
  assert.equal(slot.nextSessionAt, '2026-12-31T13:30:00.000Z');
  assert.equal(rows().length, 2);
});

test('the reminder job rolls a stale session over', async () => {
  const before = process.env.TOGETHER_REMINDERS_ENABLED;
  process.env.TOGETHER_REMINDERS_ENABLED = 'true';
  try {
    const { db, rows } = await picked();
    await queueTogetherTimeReminders(new Date('2026-12-28T09:00:00Z'), { db, queue: async () => assert.fail('must not queue') });
    assert.equal(rows().length, 2);
    assert.equal(rows()[1].next_session_at, '2026-12-31T13:30:00.000Z');
  } finally {
    if (before === undefined) delete process.env.TOGETHER_REMINDERS_ENABLED;
    else process.env.TOGETHER_REMINDERS_ENABLED = before;
  }
});

test('a missing table gives a clear result, not a crash', async () => {
  const db = fakeDb({}, { missing: true });
  const deps = { checkLink: linked(db) };
  const got = await getTogetherTime('p1', 'c1', deps);
  assert.equal(got.available, false);
  assert.equal(got.slot, null);
  await assert.rejects(saveTogetherTime('p1', 'c1', { weekday: 1, time: '10:00' }, deps), { status: 503, message: /not set up/ });
  await assert.rejects(answerTogetherTime('p1', 'c1', { outcome: 'happened' }, deps), { status: 503 });
});

const reminderDb = () => fakeDb({
  parent_together_times: [{ id: 't1', parent_id: 'p1', child_id: 'c1', next_session_at: '2026-12-24T13:30:00.000Z' }],
  users: [
    { id: 'p1', role: 'parent', phone: '+254700000000', whatsapp_reminders_enabled: true },
    { id: 'c1', role: 'learner', name: 'Amani Otieno' }
  ]
});

test('reminders are off unless the switch is exactly "true"', async () => {
  const before = process.env.TOGETHER_REMINDERS_ENABLED;
  try {
    for (const value of [undefined, '', '1', 'TRUE', 'false']) {
      if (value === undefined) delete process.env.TOGETHER_REMINDERS_ENABLED;
      else process.env.TOGETHER_REMINDERS_ENABLED = value;
      assert.equal(togetherRemindersEnabled(), false);
      const result = await queueTogetherTimeReminders(new Date('2026-12-24T13:20:00Z'), {
        db: reminderDb(), queue: async () => assert.fail('must not queue')
      });
      assert.equal(result.queued, 0);
    }
  } finally {
    if (before === undefined) delete process.env.TOGETHER_REMINDERS_ENABLED;
    else process.env.TOGETHER_REMINDERS_ENABLED = before;
  }
});

test('a reminder is queued once per chosen time', async () => {
  const before = process.env.TOGETHER_REMINDERS_ENABLED;
  process.env.TOGETHER_REMINDERS_ENABLED = 'true';
  try {
    const db = reminderDb();
    const sent = [];
    const queue = async (message) => { sent.push(message); return 'm1'; };
    const now = new Date('2026-12-24T13:20:00Z');
    assert.equal((await queueTogetherTimeReminders(now, { db, queue })).queued, 1);
    assert.equal((await queueTogetherTimeReminders(now, { db, queue })).queued, 0);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].dedupeKey, `together:t1:${Date.parse('2026-12-24T13:30:00.000Z')}`);
    assert.equal(sent[0].messageType, 'together_time');
    assert.equal(sent[0].text, "It's time to sit with Amani for a few minutes. Open Gradia Minds: http://localhost:5173/parent");
  } finally {
    if (before === undefined) delete process.env.TOGETHER_REMINDERS_ENABLED;
    else process.env.TOGETHER_REMINDERS_ENABLED = before;
  }
});

test('the reminder line is only promised to a parent who opted in', async () => {
  const before = process.env.TOGETHER_REMINDERS_ENABLED;
  process.env.TOGETHER_REMINDERS_ENABLED = 'true';
  try {
    for (const [optedIn, expected] of [[true, true], [false, false]]) {
      const db = fakeDb({ users: [{ id: 'p1', phone: '+254700000000', whatsapp_reminders_enabled: optedIn }] }, { missing: true });
      const result = await getTogetherTime('p1', 'c1', { checkLink: async () => ({ db }) });
      assert.equal(result.remindersOn, expected);
    }
  } finally {
    if (before === undefined) delete process.env.TOGETHER_REMINDERS_ENABLED;
    else process.env.TOGETHER_REMINDERS_ENABLED = before;
  }
});

test('stopping closes the open time, keeps past answers and does not reopen', async () => {
  const db = fakeDb({});
  const deps = { checkLink: linked(db), now: new Date('2026-12-22T09:00:00Z') };
  await saveTogetherTime('p1', 'c1', { weekday: 3, time: '16:30' }, deps);
  const later = { ...deps, now: new Date('2026-12-24T14:00:00Z') };
  await answerTogetherTime('p1', 'c1', { outcome: 'happened' }, later);
  await assert.rejects(stopTogetherTime('p2', 'c1', later), { status: 404 });
  const stopAt = { ...deps, now: new Date('2026-12-24T14:05:00Z') };
  await stopTogetherTime('p1', 'c1', stopAt);
  assert.equal((await getTogetherTime('p1', 'c1', stopAt)).slot, null);
  const rows = db.tables.parent_together_times;
  assert.equal(rows.length, 2);
  assert.equal(rows[0].outcome, 'happened');
  assert.ok(rows.every((row) => row.closed_at));
  const again = await saveTogetherTime('p1', 'c1', { weekday: 4, time: '17:00' }, stopAt);
  assert.equal(again.slot.weekday, 4);
});
