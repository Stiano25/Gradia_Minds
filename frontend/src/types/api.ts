import type {
  User,
  Lesson,
  Quiz,
  QuizQuestion,
} from './index'

export interface AuthResponse {
  message: string
  token: string
  accountToken?: string
  refreshToken?: string
  user: User
}

export interface AdminDashboardMetrics {
  totalCurriculumDesigns: number
  totalSubjects: number
  totalStrands: number
  totalSubStrands: number
  totalLessons: number
  pendingLessons: number
  approvedLessons: number
  totalNotes: number
  totalQuizzes: number
  totalLearners: number
  recentActivity?: Array<{
    id: string
    type: string
    title: string
    timestamp: string
    status?: string
  }>
}

export interface CreateCurriculumDesignInput {
  grade: string
  subjectName?: string
  name?: string
  disciplines?: string[]
  pdfUrl?: string
  pdfFileName?: string
}

export interface UpdateCurriculumDesignInput extends Partial<CreateCurriculumDesignInput> {}

export interface CreateSubjectInput {
  name: string
  description?: string
  grade: string
  curriculumDesignId: string
  icon?: string
  color?: string
}

export interface UpdateSubjectInput extends Partial<CreateSubjectInput> {}

export interface CreateStrandInput {
  name: string
  description?: string
  subjectId: string
  theme?: string
  isAIGenerated?: boolean
}

export interface UpdateStrandInput extends Partial<CreateStrandInput> {}

export interface CreateSubStrandInput {
  name: string
  description?: string
  strandId: string
  subjectId: string
  learningOutcomes?: string[]
  keyInquiryQuestions?: string[]
  isAIGenerated?: boolean
  lessonsAllocated?: number | null
  sequenceNumber?: number | null
}

export interface UpdateSubStrandInput extends Partial<CreateSubStrandInput> {}

export interface CreateLessonInput {
  title: string
  description?: string
  strandId: string
  subStrandId: string
  subjectId: string
  grade: string
  contentType?: 'video' | 'interactive' | 'reading'
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  duration?: number
  content?: string
  learningObjectives?: string[]
  keyConcepts?: string[]
  examples?: string[]
  summary?: string
  quiz?: Quiz
  status?: 'pending' | 'approved' | 'rejected' | 'draft'
}

export interface UpdateLessonInput extends Partial<CreateLessonInput> {}

export interface CreateNoteInput {
  title: string
  description?: string
  subStrandId?: string
  grade: string
  difficulty?: string
  content: string
  learningObjectives?: string[]
  keyConcepts?: string[]
  examples?: string[]
  summary?: string
  tags?: string[]
  duration?: number
}

export interface UpdateNoteInput extends Partial<CreateNoteInput> {}

export interface CreateQuizInput {
  title: string
  description?: string
  grade?: string
  difficulty?: string
  passingScore?: number
  timeLimit?: number
  questions: QuizQuestion[]
  linkedTo?: {
    type: 'note' | 'substrand'
    id: string
  }
}

export interface UpdateQuizInput extends Partial<CreateQuizInput> {}

export interface QuestionBankEntry {
  id: string
  question: QuizQuestion
  status: 'pending' | 'approved' | 'rejected'
  subStrandId?: string
  grade?: string
  subjectId?: string
  strandId?: string
  createdAt?: string
  updatedAt?: string
}

export interface PrerequisiteEdge {
  id: string
  outcomeId: string
  prerequisiteOutcomeId: string
  confidence?: number
  reason?: string
  status: 'pending' | 'approved' | 'rejected'
}

export interface LearnerProgressReport {
  learner?: { name?: string | null; grade?: string | null; email?: string | null }
  generatedAt?: string
  summary?: {
    stepsFinished?: number
    stepsTotal?: number
    lessonsTracked: number
    completed: number
    inProgress: number
    averageScore: number | null
  }
  masteryCounts?: Record<string, number>
  skillsNeedingPractice?: Array<{
    skillFocus: string
    learningOutcomeKey: string
    status: string
  }>
  recentLessons?: Array<{
    lessonId: string
    title: string
    progress: number
    completed: boolean
    scorePercentage: number | null
  }>
}

export interface LearnerPathNode {
  id: string
  title: string
  type: 'lesson' | 'quiz' | 'checkpoint'
  status: 'locked' | 'unlocked' | 'completed'
  score?: number
}

export interface LessonWithUnlock extends Lesson {
  isUnlocked: boolean
  isCompleted: boolean
  progress: number
  lastAccessed?: string
  theme?: string | null
}

export interface NextLessonsResponse {
  nextLessons: Lesson[]
  nextSubstrand?: {
    id: string
    name: string
    subjectId?: string
    strandId?: string
  } | null
  completedCount?: number
  canProceedToNextSubstrand?: boolean
}

export interface SkillMasteryItem {
  skillFocus?: string
  learningOutcomeKey?: string
  status?: string
  consecutiveFailsAtLevel?: number
}

export interface ParsePdfResponse {
  message: string
  data?: unknown
  strandsCount?: number
  subStrandsCount?: number
}
