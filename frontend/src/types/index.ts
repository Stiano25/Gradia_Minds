import type { EngineLessonPlan } from '@/engine/lessonPlan'

export type UserRole = 'admin' | 'learner' | 'parent' | 'account'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  grade?: Grade
  phone?: string
  hasPin?: boolean
  isPilot?: boolean
  pilotUntil?: string | null
  subscriptionStatus?: 'pilot' | 'active' | 'trial' | 'grace' | 'expired' | 'none'
  subscriptionEndsAt?: string | null
  subscriptionPlanName?: string | null
}

export interface FamilyProfile {
  id: string
  name: string
  role: 'parent' | 'learner'
  grade?: number | string | null
  avatar?: string | null
  parentId?: string | null
  gradeYear?: number
  birthMonth?: number | null
  birthYear?: number | null
  hasPin: boolean
  isLocked: boolean
  lockedUntil?: string | null
  gradiaId?: string | null
}

export interface ParentChild {
  id: string
  name: string
  email: string
  grade: string | null
  birthMonth?: number | null
  birthYear?: number | null
  linkedAt?: string
  needsHelp?: Array<{ stepId: string; title: string; waitingForGrownUp?: boolean }>
}

export interface ParentChildProgress {
  child: ParentChild
  summary: {
    stepsFinished?: number
    stepsTotal?: number
    lessonsCompleted: number
    lessonsStarted: number
    averageScore: number | null
    timeSpentMinutes: number
    masteryRate: number | null
  }
  strands: Array<{
    subject: string
    strand: string
    subStrand: string
    completedLessons: number
    lessons: number
    averageScore: number | null
  }>
  recentScores: Array<{
    lessonId: string
    title: string
    score: number
    completedAt: string | null
  }>
  strengths: Array<{
    learningOutcomeKey: string
    skillFocus: string
    status: string
    bktPKnow: number | null
  }>
  weaknesses: Array<{
    learningOutcomeKey: string
    skillFocus: string
    status: string
    bktPKnow: number | null
  }>
}

export type ContentType = 'video' | 'interactive' | 'reading'
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'
export type Grade = 'K' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12'

// Quiz Question - Multiple Choice Only
export type BloomLevel = 'recall' | 'understand' | 'apply' | 'reason'
export type LearnerModality = 'visual' | 'text_steps' | 'practice' | 'mixed'

export interface QuizDistractor {
  optionIndex: number
  misconception: string
}

export type QuizOptionVisual = {
  text?: string
  diagramType: string
  params?: Record<string, unknown>
}

export interface QuizQuestion {
  id: string
  question?: string
  type?: 'multiple-choice' | 'drag-to-target' | 'numeric-entry' | 'true-false' | 'short-answer'
  options?: Array<string | QuizOptionVisual>
  /** Omitted on learner lesson payloads — served only via adaptive endpoints */
  correctAnswerIndex?: number
  correctAnswer?: number | string
  explanation?: string
  optionExplanations?: string[]
  feedbackCorrect?: string
  feedbackIncorrect?: string
  difficulty?: 'easy' | 'intermediate' | 'advanced'
  points?: number
  learningOutcomeIndex?: number
  learningOutcomeKey?: string
  skillFocus?: string
  bloomLevel?: BloomLevel
  distractors?: QuizDistractor[]
  /**
   * Full reasoning for every option, indexed like `options`. Admin review only —
   * never served on any learner endpoint, and never a substitute for the terse
   * learner-facing `explanation` / `misconception` strings.
   */
  reviewRationale?: string[]
  modality?: Exclude<LearnerModality, 'mixed'> | 'practice' | 'visual' | 'text_steps'
  /**
   * How the learner answers.
   * Distinct from legacy `type: 'multiple-choice'`, which is kept for older banks.
   */
  interactionType?:
    | 'multiple_choice'
    | 'drag_to_target'
    | 'numeric_entry'
    | 'matching_pairs'
    | 'odd_one_out'
  params?: Record<string, unknown>
  answerFormula?: string
  activity?: string
  left?: string[]
  right?: string[]
  correctPairs?: number[][]
  diagramBriefId?: string | null
  steps?: string[]
  /** Set when AI output is too close to a past-paper exemplar — admin should review */
  flagged_near_duplicate?: boolean
  /** Outcome label was assigned via remap fallback (no dedicated generated question) */
  coverage_remapped?: boolean
  /** Automated QA flagged a quality issue — admin should review */
  qa_flagged?: boolean
  qa_issue?: string | null
  /** Set when this quiz item was pulled from the reviewed question bank */
  bankEntryId?: string
  template?: boolean
  templateId?: string
}

export type QuizSource = 'templates' | 'fixed_pool'

export interface QuizTemplate {
  id: string
  /** Operation type: addition | subtraction | number_concept | … */
  family?: string
  /** Difficulty tier within that operation. Legacy stored lessons used outcomeFamily. */
  rung?: string
  outcomeFamily?: string
  difficulty?: 'easy' | 'intermediate' | 'advanced'
  interactionType?:
    | 'multiple_choice'
    | 'drag_to_target'
    | 'numeric_entry'
    | 'matching_pairs'
    | 'odd_one_out'
  skillFocus?: string
  learningOutcomeIndex?: number
  learningOutcomeKey?: string
  bloomLevel?: BloomLevel
  modality?: Exclude<LearnerModality, 'mixed'> | 'practice' | 'visual' | 'text_steps'
  constraints?: Record<string, unknown>
  questionText?: string
  answerFormula?: string
}

export interface QuizBankStats {
  total: number
  byBloom: Record<string, number>
  byModality: Record<string, number>
  byOutcome: Record<string, { total: number; visual: number; text_steps: number; practice: number }>
  templates?: {
    total: number
    byTier: Record<string, number>
    byOutcome: Record<string, number>
  }
}

/** Post-generation outcome coverage summary (1-based learningOutcomeIndex) */
export interface QuizCoverageReport {
  realCovered: number[]
  remapped: number[]
  stillMissing: number[]
  outcomes: string[]
  templateCount?: number
  templateTiers?: string[]
}

// Standalone Quiz / lesson quiz envelope
export interface Quiz {
  id?: string
  title: string
  description?: string
  grade?: Grade
  difficulty?: Difficulty
  source?: QuizSource
  templates?: QuizTemplate[]
  questions: QuizQuestion[]
  /** Present on learner-sanitized payloads (stems stripped) */
  questionCount?: number
  bankStats?: QuizBankStats
  coverageReport?: QuizCoverageReport
  passingScore: number
  timeLimit?: number
  linkedTo?: {
    type: 'note' | 'substrand'
    id: string
  }
  contentBlocks?: LessonContentBlock[]
  visualBriefs?: LessonVisualBrief[]
  visualAssets?: LessonVisualAsset[]
  /** Teaching engine items planned at generation (Grade 1–3 Numbers). */
  engine?: EngineLessonPlan | null
  createdAt?: string
  updatedAt?: string
}

export interface LessonVisualBrief {
  id?: string
  skillFocus: string
  outcomeKey?: string
  brief: string
  diagramType?: string
  params?: Record<string, unknown>
  /** teaching = lesson content; question = one visual quiz item */
  scope?: 'teaching' | 'question'
  questionId?: string
  /** template = code SVG; upload = admin file */
  source?: 'template' | 'upload'
  customUrl?: string
}

export interface LessonContentBlock {
  id?: string
  type: 'text' | 'diagram'
  text?: string
  briefId?: string
}

export interface LessonVisualAsset {
  id?: string | null
  url: string
  skillFocus?: string
  outcomeKey?: string
  alt?: string
  brief?: string
  diagramType?: string
  attribution?: string
}

export interface LearnerProfile {
  userId: string
  preferredModality: LearnerModality
  scaffoldTolerance: number
  modalityPromptSeen: boolean
}

// Note - Content Only (No Quizzes)
export interface Note {
  id: string
  title: string
  description: string
  subStrandId?: string // Optional link to sub-strand
  grade: Grade
  difficulty: Difficulty
  content: string // Plain text; optional {{term:…}} / {{example:…}} emphasis
  images?: string[] // Array of image URLs (uploaded)
  videos?: {
    type: 'upload' | 'youtube' | 'vimeo'
    url: string
  }[]
  learningObjectives?: string[]
  keyConcepts?: string[]
  examples?: string[]
  summary?: string
  tags: string[]
  duration: number // in minutes
  createdAt: string
  updatedAt: string
}

// Curriculum Design - Per subject, named as Grade{number}_{SubjectName}_Curriculum Design
export interface CurriculumDesign {
  id: string
  grade: Grade
  subjectName?: string // The subject name this curriculum design belongs to
  name: string // Auto-generated: "Grade{number}_{SubjectName}_Curriculum Design"
  disciplines: string[] // Custom disciplines (e.g., "Mathematics", "Physics", "Agriculture")
  pdfUrl?: string // Uploaded PDF file URL
  pdfFileName?: string
  createdAt: string
  updatedAt: string
}

// Subject - Curriculum design is auto-created when subject is created
export interface Subject {
  id: string
  name: string
  description?: string
  curriculumDesignId: string // Auto-created curriculum design ID
  grade: Grade
  icon?: string // Icon identifier or URL
  color?: string // Color theme
  createdAt: string
  updatedAt: string
}

// Strand - AI-generated from Curriculum PDF (topics)
export interface Strand {
  id: string
  name: string
  description?: string
  subjectId: string // Links to Subject
  theme?: string // Optional theme from PDF
  isAIGenerated: boolean
  createdAt: string
  updatedAt: string
}

// SubStrand - AI-generated from Curriculum PDF (sub-topics under strands)
export interface SubStrand {
  id: string
  name: string
  description?: string
  strandId: string // Links to Strand
  subjectId: string // Links to Subject
  learningOutcomes: string[] // Learning outcomes from PDF
  keyInquiryQuestions: string[] // Key inquiry questions from PDF
  isAIGenerated: boolean
  lessonsAllocated?: number | null
  sequenceNumber?: number | null
  createdAt: string
  updatedAt: string
}

/** Curriculum unit — 1:1 with a sub-strand in the `units` table. Not the sub-strand id. */
export interface Unit {
  id: string
  subStrandId: string
  strandId: string
  subjectId: string
  grade?: Grade | null
  name: string
  sequenceNumber?: number | null
  lessonsAllocated?: number | null
  createdAt?: string
  updatedAt?: string
}

// Lesson - AI-generated from SubStrand
export interface Lesson {
  id: string
  title: string
  description: string
  strandId: string // Links to Strand
  subStrandId: string // Links to SubStrand
  subjectId: string // Links to Subject
  grade: Grade
  contentType: ContentType
  difficulty: Difficulty
  tags: string[]
  duration: number // in minutes
  videoUrl?: string
  content?: string // Plain text; optional {{term:…}} / {{example:…}} emphasis
  images?: string[] // Array of image URLs
  videos?: {
    type: 'upload' | 'youtube' | 'vimeo'
    url: string
  }[]
  learningObjectives?: string[]
  keyConcepts?: string[]
  examples?: string[]
  summary?: string
  quiz?: Quiz
  /** Learner payload copy of quiz.engine. */
  engine?: EngineLessonPlan | null
  visualAssets?: LessonVisualAsset[]
  visualBriefs?: LessonVisualBrief[]
  contentBlocks?: LessonContentBlock[]
  theme?: string | null // Theme from strand (e.g., "Theme 1", "1")
  lessonOrder?: number
  // Approval workflow
  isAIGenerated: boolean
  status: 'pending' | 'approved' | 'rejected' | 'draft'
  approvedAt?: string
  approvedBy?: string
  createdAt: string
  updatedAt: string
}

export interface Recommendation {
  id: string
  lessonId: string
  reason: string
  priority: 'high' | 'medium' | 'low'
}

export interface LearnerProgress {
  lessonId: string
  completed: boolean
  progress: number // 0-100
  lastAccessed: string
}

export type PathMapStepState = 'done' | 'current' | 'locked' | 'open'

export interface PathMapStep {
  id: string
  title: string
  state: PathMapStepState
  stars: number | null
}

export interface PathMapSection {
  key: string
  title: string
  done: number
  total: number
  steps: PathMapStep[]
}

/** From /learner/path/next: which declared way to teach this step, and whether to give extra support (an earlier hint). */
export interface TeachingWay {
  way: string
  support: boolean
}

/** A stretch of the guided path (Grades 1-3) that ends in a badge. Optional on PathMap; for now one per sub-strand group. */
export interface PathMapUnit {
  id: string
  title: string
  done: number
  total: number
  badge: { earned: boolean }
  steps: PathMapStep[]
}

export interface PathMap {
  grade: number
  currentStepId: string | null
  sections: PathMapSection[]
  units?: PathMapUnit[]
}

export * from './api'
