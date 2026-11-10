import { getDbClient } from '../config/supabase.js';

export class LessonReward {
  static tableName = 'lesson_rewards';

  static async create({ userId, lessonId, stars, flags, countsTowardGoal }) {
    const { error } = await getDbClient().from(this.tableName).insert({
      user_id: userId,
      lesson_id: lessonId,
      stars,
      star_flags: flags || {},
      counts_toward_goal: !!countsTowardGoal
    });
    if (error) throw error;
  }

  /** Lifetime stars and this week's goal count. */
  static async summary(userId, weekStart) {
    const { data, error } = await getDbClient()
      .from(this.tableName)
      .select('stars, counts_toward_goal, created_at')
      .eq('user_id', userId);
    if (error) throw error;
    const rows = data || [];
    return {
      totalStars: rows.reduce((n, r) => n + (Number(r.stars) || 0), 0),
      weekLessons: rows.filter((r) => r.counts_toward_goal && r.created_at >= weekStart).length
    };
  }
}
