import type {
  PathMap,
  User,
  CurriculumDesign,
  Subject,
  Strand,
  SubStrand,
  Unit,
  Lesson,
  Note,
  Quiz,
  LearnerProfile,
  AdminDashboardMetrics,
  CreateCurriculumDesignInput,
  UpdateCurriculumDesignInput,
  CreateSubjectInput,
  UpdateSubjectInput,
  CreateStrandInput,
  UpdateStrandInput,
  CreateSubStrandInput,
  UpdateSubStrandInput,
  CreateNoteInput,
  UpdateNoteInput,
  CreateQuizInput,
  UpdateQuizInput,
  AuthResponse,
  PrerequisiteEdge,
  SkillMasteryItem,
  ParsePdfResponse,
  LearnerProgressReport,
  ParentChild,
  ParentChildProgress,
  FamilyProfile,
} from '@/types'

// API Client for backend communication

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:3000/api');

export interface PaymentPlan {
  id: string;
  code: string;
  name: string;
  period_days: number;
  per_child: boolean;
  amount_kes: number;
  active: boolean;
}

export interface PaymentRecord {
  id: string;
  amount_kes: number;
  phone: string;
  mpesa_receipt: string | null;
  status: 'pending' | 'success' | 'failed' | 'cancelled' | 'timeout';
  created_at: string;
}

export interface SubscriptionStatus {
  id: string;
  status: 'pending' | 'active' | 'expired' | 'cancelled';
  starts_at: string;
  ends_at: string;
  children_count: number;
  is_trial: boolean;
  plan: { id?: string; code?: string; name: string; per_child?: boolean } | null;
}

export interface ChildCreationAccess {
  allowed: boolean;
  status?: number;
  code?: string;
  reason: string;
  paidSlots?: number;
  message?: string;
}

export interface FamilyAccessSummary {
  allowed: boolean;
  reason: string;
  inGracePeriod: boolean;
  graceEndsAt: string | null;
  isPilot: boolean;
  pilotUntil: string | null;
  hasUsedTrial: boolean;
  canAddChild?: ChildCreationAccess;
  subscription?: SubscriptionStatus | null;
}

export interface LearnerLessonChoice {
  lessonId: string
  title: string
  grade: string
  subjectName: string
  strandName: string
  familyId: string
  familyName: string
  lessonOrder: number
  duration: number | null
  progress: number
  completed: boolean
  inProgress: boolean
  /** Any saved answers, whether or not the lesson is passed. */
  started?: boolean
  mastered: boolean
  isRecommended: boolean
  prerequisites: { lessonId: string; title: string; completed: boolean }[]
}

export interface LearnerLessonCatalog {
  ownGrade: string | null
  grades: string[]
  lessons: LearnerLessonChoice[]
  recommendedLessonId: string | null
}

export interface LearnerNodeChoice {
  nodeId: string
  title: string
  grade: string
  familyId: string
  familyName: string
  isRecommended: boolean
  inProgress: boolean
  /** Any saved answers, whether or not the lesson is passed. */
  started?: boolean
  mastered: boolean
  prerequisites: { nodeId: string; title: string }[]
}

export interface LearnerNodeCatalog {
  ownGrade: string | null
  grades: string[]
  lessons: LearnerNodeChoice[]
  recommendedNodeId: string | null
}

export interface LearnerLessonPlayerData {
  lesson: {
    id: string
    title: string
    grade: string
    description: string
    content: string
    summary: string
    keyConcepts: string[]
    examples: unknown[]
    contentBlocks: { type: 'text'; text: string }[]
    passingScore: number
    questions: {
      id: string
      question: string
      type: string
      answerMode: 'choice-index' | 'choice-value' | 'pairs' | 'text'
      interactionType: string | null
      options: string[]
      left: string[]
      right: string[]
      skillFocus: string | null
      learningOutcomeKey: string | null
      modality: string
    }[]
  }
  state: { answers: Record<string, { response: { optionIndex?: number; value?: string | number | boolean; pairs?: [number, number][] }; correct: boolean; answeredAt: string }> }
  progress: { progress: number; completed: boolean }
}

export interface LearnerLessonAnswerResult {
  correct: boolean
  explanation: string
  correctAnswer: unknown
  score?: number
  answeredCount?: number
  totalQuestions?: number
  completed: boolean
  progress: number
  duplicate?: boolean
  /** Derived on the server from existing data: this answer finished the lesson for the first time. */
  justLearned?: boolean
  /** Card level before and after this answer (0 not learned, 1 Learned, 5 Mastered); null if it could not be read. */
  levelBefore?: number | null
  levelAfter?: number | null
  levelRose?: boolean
}

export interface FamilyCertificate {
  familyName: string
  grade: string
  learnerName: string
  issuedAt: string
}

export interface ParentStuckLesson {
  /** The gap name as the weekly report lists it. */
  title: string
  /** The lesson whose saved answers show the problem. */
  nodeId: string
  tries: { total: number }
  mistakes: {
    mistakeId: string
    count: number
    examples: { questionId: string; prompt: string; typedAnswer: string; failingStepId: string | null }[]
  }[]
}

export interface ParentWeeklyReport {
  child: Pick<ParentChild, 'id' | 'name' | 'grade'>
  weekStart: string
  weekEnd: string
  practiceDays: number
  targetDays: number
  /** Maths rounds finished this week and the weekly target (about 8). Absent on older reports. */
  roundsThisWeek?: number
  targetRounds?: number
  families: {
    familyId: string
    familyName: string
    familyNameSw: string
    status: 'on_track' | 'likely_gap' | 'not_enough_data'
    gapSkills: string[]
    latestActivityAt: string
  }[]
  action: {
    id: string
    familyName: string
    focusName: string
    text: { en: string; sw: string }
    shownAt: string
    response: 'we_did_it' | 'not_yet' | null
    tappedAt: string | null
  } | null
}

export interface ParentWhatsAppPreferences {
  phone: string | null
  enabled: boolean
}

export interface AdminWhatsAppRecipient {
  id: string
  name: string
  email: string | null
  phone: string
}

export interface AdminWhatsAppMessageResult {
  recipientId: string
  name: string
  phone: string
  status: string
  messageId: string
  error: string | null
  retryable: boolean
}

export interface AdminWhatsAppMessage {
  id: string
  recipientParentId: string | null
  recipientPhone: string
  messageType: string
  body: string
  status: string
  errorMessage: string | null
  createdAt: string
  sentAt: string | null
}

export type SkillMapStep = {
  id: string
  grade: number
  subStrand: string
  title: string
  kind: 'core' | 'added' | 'stretch'
  gap?: string | null
  stages: { kind: string; tool?: string; storyType?: string }[]
  why?: { decision?: string; text?: string } | null
  buildsOn?: string[]
  outcome?: string
}
export type StepContent = {
  /** Old drafts may still carry showMe and why; the engine now writes those itself and ignores them. Only stories are edited. */
  showMe?: { stages: { stageIndex: number; intro: string; lines: string[] }[] } | { intro: string; lines: string[] }
  stories?: { setting: string; names: string[]; thing: string; sentence: string }[]
  why?: { childPrompt: string; explanation: string }
}
export type StepContentRow = {
  id: string
  step_id: string
  version: number
  status: 'draft' | 'approved' | 'rejected'
  content: StepContent
  provider?: string | null
}
export type StepContentItem = { stepId: string; latest: StepContentRow | null; approved: StepContentRow | null }
export type StepContentGenerateResult = { stepId: string; ok: boolean; skipped?: boolean; message?: string; row?: StepContentRow; problems?: string[] }
/** What the engine writes itself for a step: a sample Show me narration per stage and the why words (read only). */
export type StepPreview = {
  stepId: string
  needsStories: boolean
  stages: { stageIndex: number; kind: string; tool: string | null; storyType: string | null; narration: { intro: string; lines: string[] } | null; problems: string[] }[]
  why: { childPrompt: string; explanation: string } | null
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    let token: string | null = null;
    if (typeof window !== 'undefined') {
      const profileToken = sessionStorage.getItem('profileToken');
      const accountToken = localStorage.getItem('accountToken') || sessionStorage.getItem('accountToken');
      const fallbackToken = sessionStorage.getItem('token') || localStorage.getItem('token');

      // Profile listing, PIN enter, setup, or account deletion endpoints require accountToken
      if (
        endpoint.startsWith('/profiles') &&
        !endpoint.startsWith('/profiles/children') &&
        !endpoint.includes('/reset-pin')
      ) {
        token = accountToken || profileToken || fallbackToken;
      } else {
        // Learning endpoints, child management, and parent endpoints use profileToken
        token = profileToken || accountToken || fallbackToken;
      }
    }

    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> | undefined),
    };

    // Don't override FormData content-type
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    }

    // A caller may pass its own Authorization header (e.g. a parent PIN unlock token)
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      if (
        response.status === 402 &&
        endpoint.startsWith('/learner/') &&
        endpoint !== '/learner/answers' &&
        typeof window !== 'undefined'
      ) {
        window.dispatchEvent(new Event('subscription:required'));
      }
      const message =
        error.message ||
        error.error ||
        `HTTP error! status: ${response.status}`;
      const errorObj = new Error(message) as Error & {
        details?: string;
        hint?: string;
        code?: string;
        error?: string;
        status?: number;
        problems?: string[];
        retryAfterSeconds?: number;
        remainingAttempts?: number;
        locked?: boolean;
        lockedUntil?: string;
        subscriptionRequired?: boolean;
      };
      if (error.details) errorObj.details = error.details;
      if (error.hint) errorObj.hint = error.hint;
      if (error.code) errorObj.code = error.code;
      if (error.error) errorObj.error = error.error;
      if (Array.isArray(error.problems)) errorObj.problems = error.problems;
      if (typeof error.retryAfterSeconds === 'number') errorObj.retryAfterSeconds = error.retryAfterSeconds;
      if (typeof error.remainingAttempts === 'number') errorObj.remainingAttempts = error.remainingAttempts;
      if (error.locked) errorObj.locked = true;
      if (typeof error.lockedUntil === 'string') errorObj.lockedUntil = error.lockedUntil;
      if (response.status === 402 || error.subscriptionRequired) errorObj.subscriptionRequired = true;
      errorObj.status = response.status;
      throw errorObj;
    }

    return response.json();
  }

  // Admin API methods
  admin = {
    // Dashboard
    getDashboardMetrics: () => this.request<AdminDashboardMetrics>('/admin/dashboard/metrics'),
    getPlans: () => this.request<PaymentPlan[]>('/admin/plans'),
    updatePlan: (id: string, data: { amount_kes?: number; active?: boolean }) =>
      this.request<PaymentPlan>(`/admin/plans/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),

    // Curriculum
    getCurriculumDesigns: () => this.request<CurriculumDesign[]>('/admin/curriculum'),
    getCurriculumDesign: (id: string) => this.request<CurriculumDesign>(`/admin/curriculum/${id}`),
    getCurriculumDesignsByGrade: (grade: string) => 
      this.request<CurriculumDesign[]>(`/admin/curriculum/grade/${grade}`),
    createCurriculumDesign: (data: CreateCurriculumDesignInput | Record<string, unknown>) => 
      this.request<CurriculumDesign>('/admin/curriculum', { method: 'POST', body: JSON.stringify(data) }),
    updateCurriculumDesign: (id: string, data: UpdateCurriculumDesignInput | Record<string, unknown>) => 
      this.request<CurriculumDesign>(`/admin/curriculum/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteCurriculumDesign: (id: string) => 
      this.request<{ message: string }>(`/admin/curriculum/${id}`, { method: 'DELETE' }),

    // Subjects
    getSubjects: () => this.request<Subject[]>('/admin/subjects'),
    getSubject: (id: string) => this.request<Subject>(`/admin/subjects/${id}`),
    getSubjectsByCurriculumDesign: (curriculumDesignId: string) => 
      this.request<Subject[]>(`/admin/subjects/curriculum/${curriculumDesignId}`),
    getSubjectsByGrade: (grade: string) => 
      this.request<Subject[]>(`/admin/subjects/grade/${grade}`),
    createSubject: (data: CreateSubjectInput | Omit<Subject, 'id' | 'createdAt' | 'updatedAt'>) => 
      this.request<Subject>('/admin/subjects', { method: 'POST', body: JSON.stringify(data) }),
    parseSubjectPDF: (id: string) => 
      this.request<ParsePdfResponse>(`/admin/subjects/parse-pdf/${id}`, { method: 'POST' }),
    updateSubject: (id: string, data: UpdateSubjectInput | Partial<Subject>) => 
      this.request<Subject>(`/admin/subjects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteSubject: (id: string) => 
      this.request<{ message: string }>(`/admin/subjects/${id}`, { method: 'DELETE' }),

    // Upload
    uploadPDF: async (file: File) => {
      const formData = new FormData();
      formData.append('pdf', file);
      return this.request<{ url: string; fileName: string }>('/admin/upload/pdf', {
        method: 'POST',
        body: formData,
      });
    },

    // Knowledge bank (exam / past-paper RAG)
    listKnowledge: () => this.request<unknown[]>('/admin/knowledge'),
    uploadKnowledge: async (file: File, meta: {
      title?: string
      grade?: string
      subjectId?: string
      subjectName?: string
      sourceType?: 'exam' | 'past_paper' | 'notes'
    }) => {
      const formData = new FormData();
      formData.append('pdf', file);
      if (meta.title) formData.append('title', meta.title);
      if (meta.grade) formData.append('grade', meta.grade);
      if (meta.subjectId) formData.append('subjectId', meta.subjectId);
      if (meta.subjectName) formData.append('subjectName', meta.subjectName);
      if (meta.sourceType) formData.append('sourceType', meta.sourceType);
      return this.request<unknown>('/admin/knowledge/upload', {
        method: 'POST',
        body: formData,
      });
    },
    deleteKnowledge: (id: string) =>
      this.request<{ message: string }>(`/admin/knowledge/${id}`, { method: 'DELETE' }),


    // Step content (words for skill-map steps)
    getSkillMap: () => this.request<{ steps: SkillMapStep[] }>('/admin/skill-map'),
    getStepPreview: (stepId: string) => this.request<StepPreview>(`/admin/skill-map/${encodeURIComponent(stepId)}/preview`),
    listStepContent: (params?: { grade?: number | string; subStrand?: string }) => {
      const qs = new URLSearchParams()
      if (params?.grade) qs.set('grade', String(params.grade))
      if (params?.subStrand) qs.set('subStrand', params.subStrand)
      const suffix = qs.toString() ? `?${qs.toString()}` : ''
      return this.request<{ items: StepContentItem[] }>(`/admin/step-content${suffix}`)
    },
    generateStepContent: (body: { stepId: string } | { grade: number; subStrand: string }) =>
      this.request<{ results: StepContentGenerateResult[] }>('/admin/step-content/generate', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    updateStepContent: (id: string, content: StepContent) =>
      this.request<{ row: StepContentRow }>(`/admin/step-content/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ content }),
      }),
    approveStepContent: (id: string) =>
      this.request<{ row: StepContentRow }>(`/admin/step-content/${id}/approve`, { method: 'POST' }),
    rejectStepContent: (id: string) =>
      this.request<{ row: StepContentRow }>(`/admin/step-content/${id}/reject`, { method: 'POST' }),

    listPrerequisiteEdges: (params?: { status?: string; limit?: number }) => {
      const qs = new URLSearchParams()
      if (params?.status) qs.set('status', params.status)
      if (params?.limit) qs.set('limit', String(params.limit))
      const suffix = qs.toString() ? `?${qs.toString()}` : ''
      return this.request<PrerequisiteEdge[]>(`/admin/prerequisite-edges${suffix}`)
    },
    approvePrerequisiteEdge: (id: string) =>
      this.request<PrerequisiteEdge>(`/admin/prerequisite-edges/${id}/approve`, { method: 'PATCH' }),
    rejectPrerequisiteEdge: (id: string, rejectReason?: string) =>
      this.request<PrerequisiteEdge>(`/admin/prerequisite-edges/${id}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ rejectReason }),
      }),
    editPrerequisiteEdge: (
      id: string,
      payload: { reason?: string; confidence?: number; prerequisiteOutcomeId?: string }
    ) =>
      this.request<PrerequisiteEdge>(`/admin/prerequisite-edges/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),

    // Strands
    getStrands: () => this.request<Strand[]>('/admin/strands'),
    getStrand: (id: string) => this.request<Strand>(`/admin/strands/${id}`),
    getStrandsBySubject: (subjectId: string) => 
      this.request<Strand[]>(`/admin/strands/subject/${subjectId}`),
    getUnitsByStrand: (strandId: string) =>
      this.request<Unit[]>(`/admin/strands/${strandId}/units`),
    createStrand: (data: CreateStrandInput | Omit<Strand, 'id' | 'createdAt' | 'updatedAt'>) => 
      this.request<Strand>('/admin/strands', { method: 'POST', body: JSON.stringify(data) }),
    updateStrand: (id: string, data: UpdateStrandInput | Partial<Strand>) => 
      this.request<Strand>(`/admin/strands/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteStrand: (id: string) => 
      this.request<{ message: string }>(`/admin/strands/${id}`, { method: 'DELETE' }),

    // Sub-strands
    getSubStrands: () => this.request<SubStrand[]>('/admin/sub-strands'),
    getSubStrand: (id: string) => this.request<SubStrand>(`/admin/sub-strands/${id}`),
    getSubStrandsByStrand: (strandId: string) => 
      this.request<SubStrand[]>(`/admin/sub-strands/strand/${strandId}`),
    getSubStrandsBySubject: (subjectId: string) => 
      this.request<SubStrand[]>(`/admin/sub-strands/subject/${subjectId}`),
    createSubStrand: (data: CreateSubStrandInput | Omit<SubStrand, 'id' | 'createdAt' | 'updatedAt'>) => 
      this.request<SubStrand>('/admin/sub-strands', { method: 'POST', body: JSON.stringify(data) }),
    updateSubStrand: (id: string, data: UpdateSubStrandInput | Partial<SubStrand>) => 
      this.request<SubStrand>(`/admin/sub-strands/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteSubStrand: (id: string) => 
      this.request<{ message: string }>(`/admin/sub-strands/${id}`, { method: 'DELETE' }),

    // Lessons
    getLessons: () => this.request<Lesson[]>('/admin/lessons'),

    // Notes
    getNotes: () => this.request<Note[]>('/admin/notes'),
    getNote: (id: string) => this.request<Note>(`/admin/notes/${id}`),
    getNotesBySubStrand: (subStrandId: string) => 
      this.request<Note[]>(`/admin/notes/substrand/${subStrandId}`),
    getNotesByGrade: (grade: string) => 
      this.request<Note[]>(`/admin/notes/grade/${grade}`),
    getNotesByDifficulty: (difficulty: string) => 
      this.request<Note[]>(`/admin/notes/difficulty/${difficulty}`),
    createNote: (data: CreateNoteInput | Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => 
      this.request<Note>('/admin/notes', { method: 'POST', body: JSON.stringify(data) }),
    updateNote: (id: string, data: UpdateNoteInput | Partial<Note>) => 
      this.request<Note>(`/admin/notes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteNote: (id: string) => 
      this.request<{ message: string }>(`/admin/notes/${id}`, { method: 'DELETE' }),

    // Quizzes
    getQuizzes: () => this.request<Quiz[]>('/admin/quizzes'),
    getQuiz: (id: string) => this.request<Quiz>(`/admin/quizzes/${id}`),
    getQuizzesByLink: (type: string, id: string) => 
      this.request<Quiz[]>(`/admin/quizzes/link/${type}/${id}`),
    getQuizzesByGrade: (grade: string) => 
      this.request<Quiz[]>(`/admin/quizzes/grade/${grade}`),
    createQuiz: (data: CreateQuizInput | Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>) => 
      this.request<Quiz>('/admin/quizzes', { method: 'POST', body: JSON.stringify(data) }),
    updateQuiz: (id: string, data: UpdateQuizInput | Partial<Quiz>) => 
      this.request<Quiz>(`/admin/quizzes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteQuiz: (id: string) => 
      this.request<{ message: string }>(`/admin/quizzes/${id}`, { method: 'DELETE' }),

    // Users
    getUsers: () => this.request<User[]>('/admin/users'),
    getUser: (id: string) => this.request<User>(`/admin/users/${id}`),
    getActiveLearners: () => this.request<User[]>('/admin/users/active-learners'),
    getWhatsAppRecipients: () =>
      this.request<{ recipients: AdminWhatsAppRecipient[] }>('/admin/whatsapp/recipients'),
    getWhatsAppMessages: () =>
      this.request<{ messages: AdminWhatsAppMessage[] }>('/admin/whatsapp/messages'),
    sendWhatsAppMessage: (data: { recipientIds: string[]; text: string; requestId: string }) =>
      this.request<{ results: AdminWhatsAppMessageResult[] }>('/admin/whatsapp/messages', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateUserPilot: (id: string, data: { is_pilot?: boolean; pilot_until?: string | null }) =>
      this.request<{ id: string; name: string; email: string; is_pilot: boolean; pilot_until: string | null; isPilot: boolean; pilotUntil: string | null }>(
        `/admin/users/${encodeURIComponent(id)}/pilot`,
        {
          method: 'PATCH',
          body: JSON.stringify(data),
        }
      ),

    generateLearnerReports: (userIds: string[]) =>
      this.request<unknown>('/admin/reports/learners', {
        method: 'POST',
        body: JSON.stringify({ userIds }),
      }),
    getLearnerReport: (userId: string) => this.request<unknown>(`/admin/reports/learners/${userId}`),

    // Analytics
    getAnalytics: () => this.request<Record<string, unknown>>('/admin/analytics'),
  };

  // Learner API methods
  learner = {
    // Auth
    register: (data: {
      name: string
      email: string
      password: string
      phone?: string
      whatsapp_opt_in?: boolean
      is_adult?: boolean
      privacy_accepted?: boolean
      privacy_version?: string
      grade?: string
      role?: string
    }) =>
      this.request<AuthResponse>('/learner/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      this.request<AuthResponse>('/learner/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    refreshToken: (refreshToken: string) =>
      this.request<AuthResponse>('/learner/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      }),
    
    // Subjects - only for learner's grade, only those with strands
    getSubjects: () => this.request<Subject[]>('/learner/subjects'),
    getSubject: (id: string) => this.request<Subject>(`/learner/subject/${id}`),

    // Strands - for a subject, only those with substrands
    getStrands: (subjectId: string) =>
      this.request<Strand[]>(`/learner/strands/${subjectId}`),
    getStrand: (id: string) => this.request<Strand>(`/learner/strand/${id}`),

    // Substrands - for a strand, only those with approved lessons
    getSubstrands: (strandId: string) =>
      this.request<SubStrand[]>(`/learner/substrands/${strandId}`),
    getSubStrand: (id: string) => this.request<SubStrand>(`/learner/substrand/${id}`),


    getProfile: () => this.request<LearnerProfile>('/learner/profile'),
    updateProfile: (data: {
      preferredModality?: 'visual' | 'text_steps' | 'practice' | 'mixed'
      modalityPromptSeen?: boolean
    }) =>
      this.request<LearnerProfile>('/learner/profile', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    getProgressReport: () => this.request<LearnerProgressReport>('/learner/progress-report'),
    getNextTask: () => this.request<unknown>('/learner/next-task'),
    getReviewPicks: () => this.request<{ nodeId: string; band: 'easy' | 'standard' | 'exam' }[]>('/learner/review-picks'),
    getLessonCatalog: () => this.request<LearnerLessonCatalog>('/learner/lesson-catalog'),
    getNodeCatalog: () => this.request<LearnerNodeCatalog>('/learner/lesson-catalog'),
    recordLessonSelection: (body: { lessonId: string; destinationLessonId?: string; decision: 'open' | 'start_anyway' | 'do_first'; selectedGrade: string }) =>
      this.request<{ recorded: boolean }>('/learner/lesson-selections', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    recordNodeSelection: (body: { nodeId: string; destinationNodeId?: string; decision: 'open' | 'start_anyway' | 'do_first'; selectedGrade: string }) =>
      this.request<{ recorded: boolean }>('/learner/lesson-selections', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    saveAnswers: (answers: unknown[]) =>
      this.request<{ saved: string[]; rejected: { clientAnswerId: string | null; reason: string }[] }>('/learner/answers', {
        method: 'POST',
        body: JSON.stringify({ answers }),
      }),
    saveRoundCheckins: (checkins: unknown[]) =>
      this.request<{ saved: string[]; rejected: { clientCheckinId: string | null; reason: string }[] }>('/learner/round-checkins', {
        method: 'POST',
        body: JSON.stringify({ checkins }),
      }),
    getLesson: (lessonId: string) =>
      this.request<LearnerLessonPlayerData>(`/learner/lessons/${encodeURIComponent(lessonId)}`),
    startLesson: (lessonId: string) =>
      this.request<{ progress: number; completed: boolean }>(`/learner/lessons/${encodeURIComponent(lessonId)}/start`, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    answerLessonQuestion: (lessonId: string, body: { questionId: string; response: { optionIndex?: number; value?: string | number | boolean; pairs?: [number, number][] } }) =>
      this.request<LearnerLessonAnswerResult>(`/learner/lessons/${encodeURIComponent(lessonId)}/answer`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    getFamilyCertificate: (grade: string, familyId: string) =>
      this.request<FamilyCertificate>(`/learner/family-certificate?grade=${encodeURIComponent(grade)}&familyId=${encodeURIComponent(familyId)}`),
    getPath: () => this.request<any>('/learner/path'),
    // System-driven lesson player (step path)
    getPathNext: () => this.request<any>('/learner/path/next'),
    getPathMap: () => this.request<PathMap>('/learner/path/map'),
    postPathRound: (body: { stepId: string; way?: 'A' | 'B' | 'C'; correct: boolean; hinted: boolean; ms?: number; mistakes?: { kind: string; itemId?: string; value?: number; mistake?: string }[]; items?: { mode: 'demo' | 'weDo' | 'youDo' | 'correction' | 'review' | 'why'; way?: 'A' | 'B' | 'C'; correct: boolean; hinted: boolean; options?: number; interactionType?: string; ms?: number }[] }) =>
      this.request<any>('/learner/path/round', { method: 'POST', body: JSON.stringify(body) }),
    postPathReview: (body: { stepId: string; correct: boolean; hinted: boolean; ms?: number; mistakes?: { kind: string; itemId?: string; value?: number; mistake?: string }[] }) =>
      this.request<any>('/learner/path/review', { method: 'POST', body: JSON.stringify(body) }),
    postPathWhy: (stepId: string) =>
      this.request<any>('/learner/path/why', { method: 'POST', body: JSON.stringify({ stepId }) }),
    getSkillMastery: () => this.request<SkillMasteryItem[]>('/learner/skill-mastery'),
    getRewards: () =>
      this.request<{ totalStars: number; weekLessons: number; weeklyGoal: number; weekStart: string }>(
        '/learner/rewards'
      ),
  };

  parent = {
    getWhatsAppPreferences: () =>
      this.request<ParentWhatsAppPreferences>('/parent/whatsapp/preferences'),
    updateWhatsAppPreferences: (enabled: boolean) =>
      this.request<ParentWhatsAppPreferences>('/parent/whatsapp/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ enabled }),
      }),
    linkChild: (data: { childEmail?: string; childCode?: string }) =>
      this.request<ParentChild>('/parent/link-child', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getChildren: () => this.request<{ children: ParentChild[] }>('/parent/children'),
    getChildProgress: (childId: string) =>
      this.request<ParentChildProgress>(`/parent/child/${childId}/progress`),
    getChildLessonCatalog: (childId: string) =>
      this.request<LearnerLessonCatalog>(`/parent/child/${encodeURIComponent(childId)}/lesson-catalog`),
    getChildWeeklyReport: (childId: string) =>
      this.request<ParentWeeklyReport>(`/parent/child/${encodeURIComponent(childId)}/weekly-report`),
    getChildStuckLessons: (childId: string) =>
      this.request<{ lessons: ParentStuckLesson[] }>(`/parent/child/${encodeURIComponent(childId)}/stuck-lessons`),
    respondToWeeklyAction: (childId: string, response: 'we_did_it' | 'not_yet') =>
      this.request<{ recorded: boolean; alreadyRecorded: boolean }>(
        `/parent/child/${encodeURIComponent(childId)}/weekly-action`,
        { method: 'POST', body: JSON.stringify({ response }) },
      ),
  };

  profiles = {
    getProfiles: () =>
      this.request<{
        parent: FamilyProfile;
        children: FamilyProfile[];
        profiles: FamilyProfile[];
        access?: FamilyAccessSummary;
      }>('/profiles'),

    setupParentPin: (pin: string) =>
      this.request<{ message: string }>('/profiles/setup-parent-pin', {
        method: 'POST',
        body: JSON.stringify({ pin }),
      }),

    enterProfile: (profileId: string, pin: string) =>
      this.request<{
        success: boolean;
        profileToken?: string;
        token?: string;
        user?: User;
        locked?: boolean;
        lockedUntil?: string;
        remainingAttempts?: number;
        message?: string;
        /** Child with no PIN yet: use setupToken on /profiles/child/setup. */
        needsSetup?: boolean;
        setupToken?: string;
      }>(`/profiles/${profileId}/enter`, {
        method: 'POST',
        body: JSON.stringify({ pin }),
      }),

    gradiaLookup: (gradiaId: string) =>
      this.request<{ displayName: string; needsSetup?: boolean }>('/profiles/gradia/lookup', {
        method: 'POST',
        body: JSON.stringify({ gradiaId }),
      }),

    gradiaLogin: (gradiaId: string, pin?: string) =>
      this.request<{
        success?: boolean;
        profileToken?: string;
        token?: string;
        user?: User;
        /** First login: the child has no PIN yet. Use setupToken on childSetup. */
        needsSetup?: boolean;
        setupToken?: string;
      }>('/profiles/gradia/login', {
        method: 'POST',
        body: JSON.stringify(pin ? { gradiaId, pin } : { gradiaId }),
      }),

    /** First login: the child chooses their own PIN and picture, once. Sends the short-lived setup token. */
    childSetup: (setupToken: string, pin: string, avatar: string) =>
      this.request<{
        success?: boolean;
        profileToken?: string;
        token?: string;
        user?: User;
      }>('/profiles/child/setup', {
        method: 'POST',
        body: JSON.stringify({ pin, avatar }),
        headers: { Authorization: `Bearer ${setupToken}` },
      }),

    createChild: (data: {
      name: string;
      grade: number;
      birthMonth?: number;
      birthYear?: number;
      avatar?: string;
      consent: boolean;
      notice_version: string;
      gradiaId?: string;
    }, parentProfileToken?: string) =>
      this.request<{ message: string; child: FamilyProfile }>('/profiles/children', {
        method: 'POST',
        body: JSON.stringify(data),
        ...(parentProfileToken ? { headers: { Authorization: `Bearer ${parentProfileToken}` } } : {}),
      }),

    updateChild: (
      childId: string,
      data: { name?: string; avatar?: string; grade?: number; gradiaId?: string },
      parentProfileToken?: string
    ) =>
      this.request<{ message: string; child: FamilyProfile }>(`/profiles/children/${childId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
        ...(parentProfileToken ? { headers: { Authorization: `Bearer ${parentProfileToken}` } } : {}),
      }),

    resetPin: (targetProfileId: string, data: { password: string; newPin: string }) =>
      this.request<{ message: string }>(`/profiles/${targetProfileId}/reset-pin`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    deleteChild: (childId: string, pin: string) =>
      this.request<{ message: string }>(`/profiles/children/${childId}`, {
        method: 'DELETE',
        body: JSON.stringify({ pin }),
      }),

    deleteAccount: (password: string) =>
      this.request<{ message: string }>('/profiles/account', {
        method: 'DELETE',
        body: JSON.stringify({ password }),
      }),
  };

  payments = {
    getPlans: () => this.request<PaymentPlan[]>('/plans'),
    startStk: (data: { plan_id: string; phone: string; children_count?: number }) =>
      this.request<{ payment_id: string; status: 'pending' }>('/payments/stk', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getStatus: (id: string) =>
      this.request<PaymentRecord>(`/payments/status/${encodeURIComponent(id)}`),
    getHistory: () => this.request<PaymentRecord[]>('/payments/history'),
    getSubscription: () =>
      this.request<{ subscription: SubscriptionStatus | null; access?: FamilyAccessSummary }>('/payments/subscription'),
    activateTrial: () =>
      this.request<{ subscription_id: string; ends_at: string }>('/payments/trial', {
        method: 'POST',
        body: JSON.stringify({}),
      }),
  };
}

export const api = new ApiClient(API_BASE_URL);
export default api;
