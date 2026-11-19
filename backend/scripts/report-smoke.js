/**
 * Smoke test for the admin learner report: node scripts/report-smoke.js (from backend/).
 * Builds reports for testpupil1..5@example.com and prints strengths/weaknesses per pupil.
 */
import 'dotenv/config';
import { getDbClient } from '../config/supabase.js';
import { generateLearnerReports } from '../admin/services/learnerReportService.js';

const emails = [1, 2, 3, 4, 5].map((n) => `testpupil${n}@example.com`);
const { data: users, error } = await getDbClient().from('users').select('id, email').in('email', emails);
if (error) throw error;
const { reports, classInsights } = await generateLearnerReports((users || []).map((u) => u.id));
for (const r of reports) {
  const s = r.summary;
  console.log(`\n${r.learner.email} grade ${r.learner.grade}: steps ${s.stepsFinished}/${s.stepsTotal}, accuracy ${s.accuracyPercent}%, answers ${s.attemptCount}`);
  console.log('  strengths:', r.strengths.map((i) => `${i.name} [${i.state} ${i.accuracyPercent}%]`).join('; ') || '-');
  console.log('  weaknesses:', r.weaknesses.map((i) => `${i.name} [${i.state} ${i.accuracyPercent}%]`).join('; ') || '-');
  console.log('  steady:', r.steady.length, ' recent:', r.recentActivities.slice(0, 3).map((a) => `${a.name} ${a.correct}/${a.total}`).join('; ') || '-');
  console.log('  knows why:', r.knowsWhy.rightCount, ' parent help:', r.parentHelp.length);
}
console.log('\nclass common weaknesses:', classInsights?.commonWeaknesses.map((w) => `${w.name} x${w.learnerCount}`).join('; ') || '-');
process.exit(0);
