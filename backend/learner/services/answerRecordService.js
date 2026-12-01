// Database write for learner answers. The Supabase client is imported lazily so
// importing this file (and its tests) never needs database settings.

const TABLE = 'learner_node_answers';

export const saveAnswers = async (rows) => {
  if (!rows.length) return;
  const { getDbClient } = await import('../../config/supabase.js');
  const { error } = await getDbClient()
    .from(TABLE)
    .upsert(rows, { onConflict: 'learner_id,client_answer_id', ignoreDuplicates: true });
  if (error) throw error;
};
