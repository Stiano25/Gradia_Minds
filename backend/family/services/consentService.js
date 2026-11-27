import { getDbClient } from '../../config/supabase.js';

const TABLE_NAME = 'consent_records';
const CURRENT_NOTICE_VERSION = '2026-11-27';

/**
 * Record a consent event (parent_terms, child_data, or withdrawn)
 * per Kenya Data Protection Act 2019.
 */
export const recordConsent = async ({
  parentId,
  childId = null,
  type,
  noticeVersion = CURRENT_NOTICE_VERSION,
  ip = null,
  userAgent = null
}) => {
  if (!parentId) throw new Error('parentId is required to record consent');
  if (!type || !['parent_terms', 'child_data', 'withdrawn'].includes(type)) {
    throw new Error(`Invalid consent type: ${type}`);
  }

  const { data, error } = await getDbClient()
    .from(TABLE_NAME)
    .insert({
      parent_id: parentId,
      child_id: childId || null,
      type,
      notice_version: noticeVersion,
      accepted_at: new Date().toISOString(),
      ip: ip ? String(ip).slice(0, 45) : null,
      user_agent: userAgent ? String(userAgent).slice(0, 255) : null
    })
    .select()
    .single();

  if (error) {
    console.error('Error recording consent:', error);
    throw error;
  }

  return data;
};

/**
 * Check if active consent exists for a given parent / child / type.
 */
export const hasConsent = async (parentId, type, childId = null) => {
  let query = getDbClient()
    .from(TABLE_NAME)
    .select('id, type, accepted_at')
    .eq('parent_id', parentId)
    .order('accepted_at', { ascending: false });

  if (childId) {
    query = query.eq('child_id', childId);
  } else {
    query = query.is('child_id', null);
  }

  const { data, error } = await query.limit(1).maybeSingle();
  if (error) throw error;
  if (!data) return false;

  // If latest record was 'withdrawn', consent is not active
  return data.type === type;
};

/**
 * Record withdrawal of consent.
 */
export const withdrawConsent = async ({ parentId, childId = null, ip = null, userAgent = null }) => {
  return recordConsent({
    parentId,
    childId,
    type: 'withdrawn',
    noticeVersion: CURRENT_NOTICE_VERSION,
    ip,
    userAgent
  });
};

export default {
  recordConsent,
  hasConsent,
  withdrawConsent,
  CURRENT_NOTICE_VERSION
};
