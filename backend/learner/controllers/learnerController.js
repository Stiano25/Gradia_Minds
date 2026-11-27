import { Subject } from '../../models/Subject.js';
import { Strand } from '../../models/Strand.js';
import { SubStrand } from '../../models/SubStrand.js';
import { LearnerProfile } from '../../models/LearnerProfile.js';
import { SkillMastery } from '../../models/SkillAttempt.js';
import { User } from '../../models/User.js';
import { sortSubjectsByCbc, sortStrandsByCbc } from '../../utils/cbcOrdering.js';
import { loadStrandUnitUnlock } from '../services/unitGatingService.js';

/** Resolve authenticated user id from JWT (set by authenticate middleware) */
const getUserId = (req) => req.user?.id || null;

/** Resolve learner grade from JWT, with DB refresh as fallback */
const getUserGrade = async (req) => {
  if (req.user?.grade) return req.user.grade;

  const userId = getUserId(req);
  if (!userId) return null;

  try {
    const user = await User.findById(userId, true);
    return user?.grade || null;
  } catch (error) {
    if (error.code !== '22P02') {
      console.error('Error fetching user grade:', error.message || error);
    }
    return null;
  }
};

const requireUserId = (req, res) => {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'User ID required' });
    return null;
  }
  return userId;
};

// Get subjects for learner's grade (only subjects with strands)
export const getLearnerSubjects = async (req, res) => {
  try {
    if (!requireUserId(req, res)) return;

    const grade = await getUserGrade(req);
    if (!grade) {
      return res.status(400).json({ error: 'Grade not set for user' });
    }

    const subjects = await Subject.findByGrade(grade);
    if (subjects.length === 0) {
      return res.json([]);
    }

    const subjectIdsWithStrands = await Strand.findSubjectIdsHavingAny(
      subjects.map((subject) => subject.id)
    );

    res.json(sortSubjectsByCbc(subjects.filter((subject) => subjectIdsWithStrands.has(subject.id))));
  } catch (error) {
    console.error('Error fetching learner subjects:', error);
    res.status(500).json({ error: 'Failed to fetch subjects' });
  }
};

// Get strands for a subject
export const getLearnerStrands = async (req, res) => {
  try {
    if (!requireUserId(req, res)) return;

    const { subjectId } = req.params;
    const grade = await getUserGrade(req);

    const subject = await Subject.findById(subjectId);
    if (!subject || subject.grade !== grade) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    const strands = await Strand.findBySubject(subjectId);
    if (strands.length === 0) {
      return res.json([]);
    }

    // Prefer the copy that has sub-strands (useful after duplicate PDF parses)
    const strandIdsWithSubstrands = await SubStrand.findStrandIdsHavingAny(
      strands.map((strand) => strand.id)
    );

    const withContent = strands.filter((strand) =>
      strandIdsWithSubstrands.has(strand.id)
    );
    const source = withContent.length > 0 ? withContent : strands;

    // Curriculum order, collapse near-duplicate names from re-parsed PDFs, sorted by CBC
    res.json(sortStrandsByCbc(Strand.dedupeByNamePreserveOrder(source)));
  } catch (error) {
    console.error('Error fetching learner strands:', error);
    res.status(500).json({ error: 'Failed to fetch strands' });
  }
};

/** Single subject for the learner's grade */
export const getLearnerSubject = async (req, res) => {
  try {
    if (!requireUserId(req, res)) return;

    const grade = await getUserGrade(req);
    const subject = await Subject.findById(req.params.id);
    if (!subject || subject.grade !== grade) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    res.json(subject);
  } catch (error) {
    console.error('Error fetching learner subject:', error);
    res.status(500).json({ error: 'Failed to fetch subject' });
  }
};

/** Single strand belonging to the learner's grade */
export const getLearnerStrand = async (req, res) => {
  try {
    if (!requireUserId(req, res)) return;

    const grade = await getUserGrade(req);
    const strand = await Strand.findById(req.params.id);
    if (!strand) {
      return res.status(404).json({ error: 'Strand not found' });
    }

    const subject = await Subject.findById(strand.subjectId);
    if (!subject || subject.grade !== grade) {
      return res.status(404).json({ error: 'Strand not found' });
    }

    res.json(strand);
  } catch (error) {
    console.error('Error fetching learner strand:', error);
    res.status(500).json({ error: 'Failed to fetch strand' });
  }
};

/** Single sub-strand belonging to the learner's grade */
export const getLearnerSubstrandById = async (req, res) => {
  try {
    if (!requireUserId(req, res)) return;

    const grade = await getUserGrade(req);
    const substrand = await SubStrand.findById(req.params.id);
    if (!substrand) {
      return res.status(404).json({ error: 'Substrand not found' });
    }

    const subject = await Subject.findById(substrand.subjectId);
    if (!subject || subject.grade !== grade) {
      return res.status(404).json({ error: 'Substrand not found' });
    }

    res.json(substrand);
  } catch (error) {
    console.error('Error fetching learner substrand:', error);
    res.status(500).json({ error: 'Failed to fetch substrand' });
  }
};

// Get substrands for a strand
export const getLearnerSubstrands = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;

    const { strandId } = req.params;
    const grade = await getUserGrade(req);

    const strand = await Strand.findById(strandId);
    if (!strand) {
      return res.status(404).json({ error: 'Strand not found' });
    }

    const subject = await Subject.findById(strand.subjectId);
    if (!subject || subject.grade !== grade) {
      return res.status(404).json({ error: 'Strand not found' });
    }

    const substrands = await SubStrand.findByStrand(strandId);
    if (substrands.length === 0) {
      return res.json([]);
    }

    const { flagsById, lessonsBySub, progressByLessonId, unitsBySubStrandId } = await loadStrandUnitUnlock(
      userId,
      strandId
    );

    const visible = substrands.filter((substrand) => (lessonsBySub.get(substrand.id) || []).length > 0);
    if (visible.length === 0) {
      return res.json([]);
    }

    res.json(
      visible.map((substrand) => {
        const lessons = lessonsBySub.get(substrand.id) || [];
        const total = lessons.length;
        let progressPercent = 0;
        if (total > 0) {
          const sum = lessons.reduce((acc, lesson) => {
            const p = progressByLessonId.get(lesson.id);
            if (!p) return acc;
            if (p.completed) return acc + 100;
            return acc + Math.max(0, Math.min(100, Number(p.progress) || 0));
          }, 0);
          progressPercent = Math.round(sum / total);
        }
        const estimatedMinutes = lessons.reduce(
          (acc, lesson) => acc + (Number(lesson.duration) || 10),
          0
        );

        return {
          ...substrand,
          unitId: unitsBySubStrandId.get(substrand.id)?.id ?? null,
          lessonCount: total,
          progressPercent,
          estimatedMinutes: estimatedMinutes || total * 10,
          isUnlocked: flagsById.get(substrand.id) !== false
        };
      })
    );
  } catch (error) {
    console.error('Error fetching learner substrands:', error);
    res.status(500).json({ error: 'Failed to fetch substrands' });
  }
};

export const getLearnerProfile = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const profile = await LearnerProfile.getOrCreate(userId);
    res.json(profile);
  } catch (error) {
    console.error('Error fetching learner profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

export const updateLearnerProfile = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { preferredModality, modalityPromptSeen } = req.body;
    const allowed = ['visual', 'text_steps', 'practice', 'mixed'];
    if (preferredModality && !allowed.includes(preferredModality)) {
      return res.status(400).json({ error: 'Invalid preferredModality' });
    }

    const profile = await LearnerProfile.upsert(userId, {
      preferredModality,
      modalityPromptSeen
    });
    res.json(profile);
  } catch (error) {
    console.error('Error updating learner profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const getSkillMastery = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const rows = await SkillMastery.findByUser(userId);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching skill mastery:', error);
    res.status(500).json({ error: 'Failed to fetch skill mastery' });
  }
};
