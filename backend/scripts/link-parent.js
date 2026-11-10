/**
 * Link a parent account to a child (learner) account.
 * A parent only sees children linked here.
 *
 * Usage (from backend/):
 *   node scripts/link-parent.js <parentEmail> <childEmail>
 *   node scripts/link-parent.js <parentEmail> <childEmail> --remove
 *
 * Needs migration_parent_links.sql to have been run first.
 */
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { getDbClient } from '../config/supabase.js';
import { User } from '../models/User.js';
import { publicUser } from '../learner/controllers/authController.js';

export const linkParent = async (parentEmail, childEmail, { remove = false } = {}) => {
  const parent = await User.findByEmail(parentEmail, true);
  const child = await User.findByEmail(childEmail, true);
  if (!parent) throw new Error(`No user with email ${parentEmail}`);
  if (!child) throw new Error(`No user with email ${childEmail}`);
  // Same rule as login: older databases store parents as 'learner' and login
  // promotes them by email/name, so check the effective role, not the column.
  const parentRole = publicUser(parent).role;
  if (parentRole !== 'parent') {
    throw new Error(`${parentEmail} signs in as "${parentRole}", expected "parent"`);
  }
  const childRole = publicUser(child).role;
  if (childRole !== 'learner') {
    throw new Error(`${childEmail} signs in as "${childRole}", expected "learner"`);
  }

  const db = getDbClient();
  if (remove) {
    const { error } = await db
      .from('parent_links')
      .delete()
      .eq('parent_id', parent.id)
      .eq('child_id', child.id);
    if (error) throw error;
    return `Unlinked ${child.name} from ${parent.name}.`;
  }
  const { error } = await db
    .from('parent_links')
    .upsert({ parent_id: parent.id, child_id: child.id }, { onConflict: 'parent_id,child_id' });
  if (error) throw error;
  return `Linked ${child.name} to ${parent.name}.`;
};

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const [parentEmail, childEmail] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  if (!parentEmail || !childEmail) {
    console.error('Usage: node scripts/link-parent.js <parentEmail> <childEmail> [--remove]');
    process.exit(1);
  }
  linkParent(parentEmail, childEmail, { remove: process.argv.includes('--remove') })
    .then((msg) => console.log(msg))
    .catch((err) => {
      console.error(err.message || err);
      process.exit(1);
    });
}
