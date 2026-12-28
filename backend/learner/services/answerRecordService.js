// Database write for learner answers. The Supabase client is imported lazily so
// importing this file (and its tests) never needs database settings.

const TABLE = 'learner_node_answers';
// Slip names the database takes only after migration_answer_slip_names.sql has been run.
const NEWER_SLIPS = ['point', 'sum', 'order'];
const CHECK_VIOLATION = '23514';

const upsertRows = async (rows) => {
  const { getDbClient } = await import('../../config/supabase.js');
  const { error } = await getDbClient()
    .from(TABLE)
    .upsert(rows, { onConflict: 'learner_id,client_answer_id', ignoreDuplicates: true });
  return error;
};

/** The same answer as a plain wrong one, with no slip column. */
const asPlainWrong = ({ slip, ...row }) => ({ ...row, result: 'wrong' });

export const saveAnswers = async (rows, upsert = upsertRows) => {
  if (!rows.length) return;
  let error = await upsert(rows);
  // One refused row fails the whole batch. If the database does not know the newer slip names yet, save those
  // answers as plain wrong so that no answer is lost.
  if (error?.code === CHECK_VIOLATION && rows.some((r) => NEWER_SLIPS.includes(r.slip))) {
    console.warn('Saving new slip names as plain wrong. Run database/migration_answer_slip_names.sql.');
    error = await upsert(rows.map((r) => (NEWER_SLIPS.includes(r.slip) ? asPlainWrong(r) : r)));
  }
  if (error) throw error;
};
