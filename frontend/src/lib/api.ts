import type {
  User,
  CurriculumDesign,
  Subject,
  Strand,
  SubStrand,
  Unit,
  Lesson,
  LessonVisualBrief,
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
  CreateLessonInput,
  UpdateLessonInput,
  CreateNoteInput,
  UpdateNoteInput,
  CreateQuizInput,
  UpdateQuizInput,
  AuthResponse,
  QuestionBankEntry,
  PrerequisiteEdge,
  LessonWithUnlock,
  NextLessonsResponse,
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
  plan: { name: string } | null;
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

    if (token) {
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
      };
      if (error.details) errorObj.details = error.details;
      if (error.hint) errorObj.hint = error.hint;
      if (error.code) errorObj.code = error.code;
      if (error.error) errorObj.error = error.error;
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

    listQuestionBank: (params?: {
      status?: string
      subStrandId?: string
      grade?: string
      subjectId?: string
      strandId?: string
      limit?: number
    }) => {
      const qs = new URLSearchParams()
      if (params?.status) qs.set('status', params.status)
      if (params?.subStrandId) qs.set('subStrandId', params.subStrandId)
      if (params?.grade) qs.set('grade', params.grade)
      if (params?.subjectId) qs.set('subjectId', params.subjectId)
      if (params?.strandId) qs.set('strandId', params.strandId)
      if (params?.limit) qs.set('limit', String(params.limit))
      const suffix = qs.toString() ? `?${qs.toString()}` : ''
      return this.request<QuestionBankEntry[]>(`/admin/question-bank${suffix}`)
    },
    generateQuestionBank: (subStrandId: string, count?: number) =>
      this.request<{ generated: number; items: unknown[] }>('/admin/question-bank/generate', {
        method: 'POST',
        body: JSON.stringify({ subStrandId, count }),
      }),
    approveQuestionBankEntry: (id: string) =>
      this.request<QuestionBankEntry>(`/admin/question-bank/${id}/approve`, { method: 'PATCH' }),
    rejectQuestionBankEntry: (id: string, rejectReason?: string) =>
      this.request<QuestionBankEntry>(`/admin/question-bank/${id}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ rejectReason }),
      }),
    editQuestionBankEntry: (id: string, question: Record<string, unknown>) =>
      this.request<QuestionBankEntry>(`/admin/question-bank/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ question }),
      }),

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
    getLesson: (id: string) => this.request<Lesson>(`/admin/lessons/${id}`),
    getLessonsByStrand: (strandId: string) => 
      this.request<Lesson[]>(`/admin/lessons/strand/${strandId}`),
    getLessonsBySubStrand: (subStrandId: string) => 
      this.request<Lesson[]>(`/admin/lessons/sub-strand/${subStrandId}`),
    getLessonsBySubject: (subjectId: string) => 
      this.request<Lesson[]>(`/admin/lessons/subject/${subjectId}`),
    getLessonsByStatus: (status: string) => 
      this.request<Lesson[]>(`/admin/lessons/status/${status}`),
    createLesson: (data: CreateLessonInput | Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>) => 
      this.request<Lesson>('/admin/lessons', { method: 'POST', body: JSON.stringify(data) }),
    createAIGeneratedLessons: (data: { subStrandId: string; numberOfLessons?: number }) =>
      this.request<Lesson[]>('/admin/lessons/ai-generate', { method: 'POST', body: JSON.stringify(data) }),
    createAIGeneratedLessonsStream: async (
      data: { subStrandId: string; numberOfLessons?: number },
      onProgress?: (info: { percent: number; message: string }) => void
    ) => {
      const token =
        typeof window !== 'undefined' ? sessionStorage.getItem('token') : null
      const response = await fetch(
        `${this.baseUrl}/admin/lessons/ai-generate?stream=1`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(data),
        }
      )

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }))
        throw new Error(error.message || error.error || `HTTP ${response.status}`)
      }

      if (!response.body) {
        throw new Error('No response stream from server')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let lessons: unknown[] | null = null
      let lastError: string | null = null

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() || ''

        for (const chunk of parts) {
          const line = chunk
            .split('\n')
            .find((l) => l.startsWith('data:'))
          if (!line) continue
          try {
            const payload = JSON.parse(line.slice(5).trim()) as {
              type?: string
              percent?: number
              message?: string
              lessons?: unknown[]
              usage?: {
                calls?: number
                inputTokens?: number
                outputTokens?: number
              }
            }
            if (payload.type === 'progress' || payload.percent != null) {
              onProgress?.({
                percent: payload.percent ?? 0,
                message: payload.message || 'Working…',
              })
            }
            if (payload.type === 'done') {
              lessons = payload.lessons || []
              const usage = payload.usage
              const totalTokens =
                Number(usage?.inputTokens || 0) + Number(usage?.outputTokens || 0)
              const usageSummary =
                usage?.calls != null
                  ? ` · ${usage.calls} AI calls · ${totalTokens.toLocaleString()} tokens`
                  : ''
              onProgress?.({
                percent: 100,
                message: `${payload.message || 'Done'}${usageSummary}`,
              })
            }
            if (payload.type === 'error') {
              lastError = payload.message || 'Generation failed'
            }
          } catch {
            /* ignore malformed SSE chunks */
          }
        }
      }

      if (lastError) throw new Error(lastError)
      if (!lessons) throw new Error('Generation finished without lessons')
      return lessons
    },
    updateLesson: (id: string, data: UpdateLessonInput | Partial<Lesson>) => 
      this.request<Lesson>(`/admin/lessons/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    topUpQuizBank: (id: string) =>
      this.request<{
        lesson: Lesson
        added: number
        bankSize: number
        bankStats: Record<string, unknown>
        reason?: string | null
        pendingEnqueued?: number
      }>(`/admin/lessons/${id}/quiz/top-up`, { method: 'POST' }),
    previewDiagram: (brief: Record<string, unknown>) =>
      this.request<{ svg: string; diagramType: string }>('/admin/lessons/preview-diagram', {
        method: 'POST',
        body: JSON.stringify(brief),
      }),
    updateLessonVisuals: (
      id: string,
      data: { visualBriefs?: unknown[]; contentBlocks?: unknown[] }
    ) =>
      this.request<Lesson>(`/admin/lessons/${id}/visuals`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    regenerateLessonVisual: (
      lessonId: string,
      briefId: string,
      data?: { instruction?: string; preferredType?: string }
    ) =>
      this.request<unknown>(`/admin/lessons/${lessonId}/visuals/${briefId}/regenerate`, {
        method: 'POST',
        body: JSON.stringify(data || {}),
      }),
    uploadLessonVisual: async (lessonId: string, briefId: string, file: File) => {
      const form = new FormData()
      form.append('file', file)
      return this.request<{ lesson: Lesson; brief: LessonVisualBrief; url: string }>(`/admin/lessons/${lessonId}/visuals/${briefId}/upload`, {
        method: 'POST',
        body: form,
      })
    },
    approveLesson: (id: string) => 
      this.request<Lesson>(`/admin/lessons/${id}/approve`, { 
        method: 'PATCH'
      }),
    rejectLesson: (id: string) => 
      this.request<Lesson>(`/admin/lessons/${id}/reject`, { method: 'PATCH' }),
    deleteLesson: (id: string) => 
      this.request<{ message: string }>(`/admin/lessons/${id}`, { method: 'DELETE' }),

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

    // Lessons - approved lessons for a substrand with unlock status
    getLessons: (substrandId: string) =>
      this.request<LessonWithUnlock[]>(`/learner/lessons/by-substrand/${substrandId}`),
    getLesson: (id: string) => this.request<Lesson>(`/learner/lesson/${id}`),
    // Progress tracking
    completeLesson: (lessonId: string) => 
      this.request<{ message: string; completed: boolean }>(`/learner/lessons/${lessonId}/complete`, { method: 'POST' }),
    
    updateLessonProgress: (lessonId: string, progress: number) => 
      this.request<{ message: string; progress: number }>(`/learner/lessons/${lessonId}/progress`, { 
        method: 'PATCH',
        body: JSON.stringify({ progress })
      }),
    
    // Get similar lessons from lower grades
    getSimilarLessons: (lessonId: string) => 
      this.request<Lesson[]>(`/learner/lessons/${lessonId}/similar`),
    
    // Get next lessons in same sub-strand
    getNextLessons: (lessonId: string) => 
      this.request<NextLessonsResponse>(`/learner/lessons/${lessonId}/next`),

    getProfile: () => this.request<LearnerProfile>('/learner/profile'),
    updateProfile: (data: {
      preferredModality?: 'visual' | 'text_steps' | 'practice' | 'mixed'
      modalityPromptSeen?: boolean
    }) =>
      this.request<LearnerProfile>('/learner/profile', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    submitSkillAttempts: (data: {
      lessonId: string
      modalityShown?: string
      answers: { questionId: string; selectedOptionIndex: number }[]
    }) =>
      this.request<{ message: string; results?: unknown }>('/learner/skill-attempts', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getScaffold: (lessonId: string) =>
      this.request<unknown>(`/learner/lessons/${lessonId}/scaffold`),
    startAdaptiveQuiz: (lessonId: string, retake = false) =>
      this.request<unknown>(
        `/learner/lessons/${lessonId}/adaptive-start${retake ? '?retake=1' : ''}`,
        { method: 'POST' }
      ),
    nextAdaptiveQuiz: (
      lessonId: string,
      data: {
        session: Record<string, unknown>
        selectedOptionIndex: number
        placedCount?: number
        submittedValue?: string | number
        submittedPairs?: number[][]
        responseTimeMs: number
      }
    ) =>
      this.request<unknown>(`/learner/lessons/${lessonId}/adaptive-next`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getAdaptiveReview: (lessonId: string) =>
      this.request<unknown>(`/learner/lessons/${lessonId}/adaptive-review`),
    getProgressReport: () => this.request<LearnerProgressReport>('/learner/progress-report'),
    getNextTask: () => this.request<unknown>('/learner/next-task'),
    getLessonChoices: () => this.request<unknown>('/learner/lesson-choices'),
    getPath: () => this.request<any>('/learner/path'),
    getSkillMastery: () => this.request<SkillMasteryItem[]>('/learner/skill-mastery'),
  };

  parent = {
    linkChild: (data: { childEmail?: string; childCode?: string }) =>
      this.request<ParentChild>('/parent/link-child', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getChildren: () => this.request<{ children: ParentChild[] }>('/parent/children'),
    getChildProgress: (childId: string) =>
      this.request<ParentChildProgress>(`/parent/child/${childId}/progress`),
  };

  profiles = {
    getProfiles: () =>
      this.request<{
        parent: FamilyProfile;
        children: FamilyProfile[];
        profiles: FamilyProfile[];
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
      }>(`/profiles/${profileId}/enter`, {
        method: 'POST',
        body: JSON.stringify({ pin }),
      }),

    createChild: (data: {
      name: string;
      grade: number;
      birthMonth?: number;
      birthYear?: number;
      avatar?: string;
      pin: string;
      consent: boolean;
    }) =>
      this.request<{ message: string; child: FamilyProfile }>('/profiles/children', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    updateChild: (
      childId: string,
      data: { name?: string; avatar?: string; grade?: number }
    ) =>
      this.request<{ message: string; child: FamilyProfile }>(`/profiles/children/${childId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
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
    startStk: (data: { plan_id: string; phone: string }) =>
      this.request<{ payment_id: string; status: 'pending' }>('/payments/stk', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getStatus: (id: string) =>
      this.request<PaymentRecord>(`/payments/status/${encodeURIComponent(id)}`),
    getHistory: () => this.request<PaymentRecord[]>('/payments/history'),
    getSubscription: () =>
      this.request<{ subscription: SubscriptionStatus | null }>('/payments/subscription'),
    activateTrial: () =>
      this.request<{ subscription_id: string; ends_at: string }>('/payments/trial', {
        method: 'POST',
        body: JSON.stringify({}),
      }),
  };
}

export const api = new ApiClient(API_BASE_URL);
export default api;
