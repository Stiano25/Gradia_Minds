import { getDbClient } from '../../config/supabase.js';
import { User } from '../../models/User.js';
import { Lesson } from '../../models/Lesson.js';
import { SkillMastery } from '../../models/SkillAttempt.js';
import { buildChildSummary } from '../services/parentSummary.js';
import logger from '../../utils/logger.js';

/** GET /api/parent/children — plain-words progress for each linked child. */
export const getChildren = async (req, res) => {
  try {
    const db = getDbClient();
    const { data: links, error } = await db
      .from('parent_links')
      .select('child_id')
      .eq('parent_id', req.user.id);
    if (error) throw error;

    const childIds = [...new Set((links || []).map((l) => l.child_id).filter(Boolean))];
    if (!childIds.length) return res.json({ children: [] });

    const [children, mastery, progressResult] = await Promise.all([
      User.findByIds(childIds),
      SkillMastery.findByUserIds(childIds),
      db
        .from('lesson_progress')
        .select('user_id, lesson_id, progress, completed, completed_at, updated_at')
        .in('user_id', childIds)
    ]);
    if (progressResult.error) throw progressResult.error;
    const progress = progressResult.data || [];

    const lessonTitles = await Lesson.findTitlesByIds(progress.map((p) => p.lesson_id));

    const summaries = children
      .filter((c) => c.role === 'learner' || !c.role)
      .map((child) =>
        buildChildSummary({
          child,
          mastery: mastery.filter((m) => m.userId === child.id),
          progress: progress.filter((p) => p.user_id === child.id),
          lessonTitles
        })
      );

    res.json({ children: summaries });
  } catch (err) {
    logger.error(`parent children: ${err.message}`);
    res.status(500).json({ error: 'Could not load your children right now.' });
  }
};
