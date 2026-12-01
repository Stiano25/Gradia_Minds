// Database write for learner round check-ins. The Supabase client is imported lazily so
// importing this file (and its tests) never needs database settings.

const TABLE = 'learner_round_checkins';

export const saveRoundCheckins = async (rows) => {
  if (!rows.length) return;
  const { getDbClient } = await import('../../config/supabase.js');
  const { error } = await getDbClient()
    .from(TABLE)
    .upsert(rows, { onConflict: 'learner_id,client_checkin_id', ignoreDuplicates: true });
  if (error) throw error;
};
