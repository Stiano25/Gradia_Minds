import { getFamily } from '../../concept-brain/index.js';
import FAMILY_NAMES_SW from '../../learner/services/familyNamesSw.js';

// Kiswahili label for a family. Fallback order: a filled Kiswahili name,
// then the concept-brain English name for that family ID, then the English
// name the report already had (the report still uses old family IDs today).
export const swahiliFamilyLabel = (familyId, familyName = '') => {
  const swahili = FAMILY_NAMES_SW[familyId];
  if (swahili) return swahili;
  const family = getFamily(familyId);
  if (family) return family.name;
  return familyName;
};

// Shapes a weekly action row for the parent API. The before/after effect is
// still calculated and stored server-side, but parents must never see raw
// counts, so it is not included here.
export const shapeActionForParent = (actionRow) => ({
  id: actionRow.id,
  familyName: actionRow.family_name,
  focusName: actionRow.focus_name,
  text: { en: actionRow.action_en, sw: actionRow.action_sw },
  shownAt: actionRow.shown_at,
  response: actionRow.response,
  tappedAt: actionRow.tapped_at
});
