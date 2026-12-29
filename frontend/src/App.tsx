import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, Suspense, lazy, type ReactNode } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { Shell } from '@/components/layout/Shell'
import { AdminShell } from '@/components/admin/ui'

// Keep entry/auth screens eager for fast first paint
import { Login } from '@/pages/landing/Login'
import { LoginParent } from '@/pages/landing/LoginParent'
import { LoginLearnerId } from '@/pages/landing/LoginLearnerId'
import { LoginLearnerPin } from '@/pages/landing/LoginLearnerPin'
import { LoginLearnerSetup } from '@/pages/landing/LoginLearnerSetup'
import { LoginLearnerFirstCard } from '@/pages/landing/LoginLearnerFirstCard'
import { Landing } from '@/pages/landing/Landing'
import { About } from '@/pages/landing/gradia/About'
import { Blog } from '@/pages/landing/gradia/Blog'
import { BlogPost } from '@/pages/landing/gradia/BlogPost'
import { Signup } from '@/pages/landing/Signup'
import { NotFound } from '@/pages/NotFound'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { ToastContainer } from '@/components/ui/ToastContainer'
import { Logo } from '@/components/brand/Logo'
import { startAnswerQueue } from '@/pages/learner/player/answerQueue'
import { SessionPinSheet, useSlow } from '@/components/learner/states/States'
import { ChunkErrorBoundary } from '@/components/ui/ChunkErrorBoundary'
import { PageMeta } from '@/components/seo/PageMeta'
import { getPrivateRouteSeo, isPrivatePath } from '@/lib/seoConfig'

// Heavy admin/learner pages load only when navigated to
const AdminDashboard = lazy(() =>
  import('@/pages/admin/Dashboard').then((m) => ({ default: m.AdminDashboard }))
)
const LessonCatalog = lazy(() =>
  import('@/pages/learner/LessonCatalog').then((m) => ({ default: m.LessonCatalog }))
)
const OldPlayerGate = lazy(() =>
  import('@/pages/learner/OldPlayerGate').then((m) => ({ default: m.OldPlayerGate }))
)
const AdminUsers = lazy(() =>
  import('@/pages/admin/Users').then((m) => ({ default: m.AdminUsers }))
)
const AdminWhatsApp = lazy(() =>
  import('@/pages/admin/WhatsApp').then((m) => ({ default: m.AdminWhatsApp }))
)
const AdminPlans = lazy(() =>
  import('@/pages/admin/Plans').then((m) => ({ default: m.AdminPlans }))
)
const AdminAnalytics = lazy(() =>
  import('@/pages/admin/Analytics').then((m) => ({ default: m.AdminAnalytics }))
)
const AdminStrands = lazy(() =>
  import('@/pages/admin/Strands').then((m) => ({ default: m.AdminStrands }))
)
const AdminCurriculum = lazy(() =>
  import('@/pages/admin/Curriculum').then((m) => ({ default: m.AdminCurriculum }))
)
const AdminSubStrands = lazy(() =>
  import('@/pages/admin/SubStrands').then((m) => ({ default: m.AdminSubStrands }))
)
const AdminNotes = lazy(() =>
  import('@/pages/admin/Notes').then((m) => ({ default: m.AdminNotes }))
)
const AdminQuizzes = lazy(() =>
  import('@/pages/admin/Quizzes').then((m) => ({ default: m.AdminQuizzes }))
)
const AdminSubjects = lazy(() =>
  import('@/pages/admin/Subjects').then((m) => ({ default: m.AdminSubjects }))
)
const AdminKnowledgeBank = lazy(() =>
  import('@/pages/admin/KnowledgeBank').then((m) => ({ default: m.AdminKnowledgeBank }))
)
const AdminLearnerReports = lazy(() =>
  import('@/pages/admin/LearnerReports').then((m) => ({ default: m.AdminLearnerReports }))
)
const AdminEnginePlayground = lazy(() =>
  import('@/pages/admin/EnginePlayground').then((m) => ({ default: m.AdminEnginePlayground }))
)
const AdminStepContent = lazy(() =>
  import('@/pages/admin/StepContent').then((m) => ({ default: m.AdminStepContent }))
)

const LearnerDashboard = lazy(() =>
  import('@/pages/learner/Dashboard').then((m) => ({ default: m.LearnerDashboard }))
)
const LearnPathGate = lazy(() =>
  import('@/pages/learner/LearnPathGate').then((m) => ({ default: m.LearnPathGate }))
)
const LessonPlayerPage = lazy(() =>
  import('@/pages/learner/player/LessonPlayerPage').then((m) => ({ default: m.LessonPlayerPage }))
)
const ParentHome = lazy(() =>
  import('@/pages/parent/ParentHome').then((m) => ({ default: m.ParentHome }))
)
const ParentSubject = lazy(() =>
  import('@/pages/parent/ParentSubject').then((m) => ({ default: m.ParentSubject }))
)
const ParentSubjects = lazy(() =>
  import('@/pages/parent/ParentSubjects').then((m) => ({ default: m.ParentSubjects }))
)
const ParentTogether = lazy(() =>
  import('@/pages/parent/ParentTogether').then((m) => ({ default: m.ParentTogether }))
)
const ParentPace = lazy(() =>
  import('@/pages/parent/ParentPace').then((m) => ({ default: m.ParentPace }))
)
const ParentStuckWalkthrough = lazy(() =>
  import('@/pages/parent/ParentStuckWalkthrough').then((m) => ({ default: m.ParentStuckWalkthrough }))
)
const ParentSubjectReport = lazy(() =>
  import('@/pages/parent/ParentSubjectReport').then((m) => ({ default: m.ParentSubjectReport }))
)
const ParentSettings = lazy(() =>
  import('@/pages/parent/ParentSettings').then((m) => ({ default: m.ParentSettings }))
)
const ParentPlans = lazy(() =>
  import('@/pages/parent/Plans').then((m) => ({ default: m.Plans }))
)
const SubscriptionRequired = lazy(() =>
  import('@/pages/learner/SubscriptionRequired').then((m) => ({ default: m.SubscriptionRequired }))
)
const ProfilePicker = lazy(() =>
  import('@/pages/profiles/ProfilePicker').then((m) => ({ default: m.ProfilePicker }))
)
const Privacy = lazy(() =>
  import('@/pages/legal/Privacy').then((m) => ({ default: m.Privacy }))
)
// Dev-only: renders lesson-player states with fake data, no API calls. Not registered in production builds.
const PlayerPreview = import.meta.env.DEV
  ? lazy(() => import('@/pages/dev/PlayerPreview').then((m) => ({ default: m.PlayerPreview })))
  : null

const PageFallback = () => {
  const slow = useSlow()
  return (
    <div className="ls-fb" role="status" aria-label="Loading">
      <Logo variant="mark" tone="dark" />
      {slow ? <p className="ls-fb-slow">Still loading...</p> : null}
    </div>
  )
}

// Keyed by path so moving to another page clears a failed-load message.
const LazyPage = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation()
  return (
    <ChunkErrorBoundary key={pathname}>
      <Suspense fallback={<PageFallback />}>{children}</Suspense>
    </ChunkErrorBoundary>
  )
}

const ProtectedRoute = ({
  children,
  requiredRole,
  allowedRoles,
}: {
  children: ReactNode
  requiredRole?: 'admin' | 'learner' | 'parent'
  allowedRoles?: ('admin' | 'learner' | 'parent')[]
}) => {
  const { isAuthenticated, user, hasAccountSession } = useAuthStore()

  if (!isAuthenticated) {
    if (hasAccountSession) {
      return <Navigate to="/profiles" replace />
    }
    return <Navigate to="/login" replace />
  }

  const effectiveAllowed = allowedRoles || (requiredRole ? [requiredRole] : undefined)

  if (effectiveAllowed && (!user?.role || !(effectiveAllowed as readonly string[]).includes(user.role))) {
    const fallback =
      user?.role === 'admin'
        ? '/admin'
        : user?.role === 'parent'
        ? '/parent'
        : '/learner'
    return <Navigate to={fallback} replace />
  }

  const Frame = user?.role === 'admin' ? AdminShell : Shell
  return (
    <Frame>
      <LazyPage>{children}</LazyPage>
    </Frame>
  )
}

// Progress, Recommendations and Badges are hidden (the page files are kept): send people to their own home.
const RoleHome = () => {
  const role = useAuthStore((s) => s.user?.role)
  return <Navigate to={role === 'parent' ? '/parent' : '/learner'} replace />
}

const AccountRoute = ({ children }: { children: ReactNode }) => {
  const { hasAccountSession } = useAuthStore()

  if (!hasAccountSession) {
    return <Navigate to="/login" replace />
  }

  return <LazyPage>{children}</LazyPage>
}

// Remembered parent phone: skip the landing page and open "Who's learning?"
const HomeRoute = () => {
  const { hasAccountSession, accountUser } = useAuthStore()
  if (hasAccountSession) {
    return <Navigate to={accountUser?.role === 'admin' ? '/admin' : '/profiles'} replace />
  }
  return <Landing />
}

const SubscriptionRedirectHandler = () => {
  const navigate = useNavigate()

  useEffect(() => {
    const handleSubscriptionRequired = () => {
      navigate('/subscription-required', { replace: true })
    }

    window.addEventListener('subscription:required', handleSubscriptionRequired)
    return () => window.removeEventListener('subscription:required', handleSubscriptionRequired)
  }, [navigate])

  return null
}

/** Sends waiting lesson answers from anywhere in the app, and asks for the PIN when the login has ended. */
function AnswerQueueRoot() {
  const userId = useAuthStore((s) => s.user?.id)
  useEffect(() => startAnswerQueue(), [userId])
  return <SessionPinSheet />
}

/** Ensures auth, onboarding, learner, parent, admin, and subscription routes always emit noindex, nofollow. */
function PrivateRouteMetaGuard() {
  const { pathname } = useLocation()
  if (!isPrivatePath(pathname)) return null
  return <PageMeta {...getPrivateRouteSeo(pathname)} />
}

function App() {
  const { initializeAuth } = useAuthStore()

  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  return (
    <BrowserRouter>
      <PrivateRouteMetaGuard />
      <SubscriptionRedirectHandler />
      <AnswerQueueRoot />
      <ToastContainer />
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/about" element={<About />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/login" element={<Login />} />
        <Route path="/login/learner" element={<LoginLearnerId />} />
        <Route path="/login/learner/pin" element={<LoginLearnerPin />} />
        <Route path="/login/learner/setup" element={<LoginLearnerSetup />} />
        <Route path="/login/learner/first-card" element={<LoginLearnerFirstCard />} />
        <Route path="/login/parent" element={<LoginParent />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/privacy"
          element={
            <Suspense fallback={<PageFallback />}>
              <Privacy />
            </Suspense>
          }
        />
        {import.meta.env.DEV && PlayerPreview && (
          <Route
            path="/dev/player-preview"
            element={
              <Suspense fallback={<PageFallback />}>
                <PlayerPreview />
              </Suspense>
            }
          />
        )}
        <Route
          path="/profiles"
          element={
            <AccountRoute>
              <ProfilePicker />
            </AccountRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/whatsapp"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminWhatsApp />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/plans"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminPlans />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLearnerReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/strands"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminStrands />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/curriculum"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminCurriculum />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/subjects"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminSubjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/engine"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminEnginePlayground />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/step-content"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminStepContent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/knowledge"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminKnowledgeBank />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/substrands"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminSubStrands />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/notes"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminNotes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/quizzes"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminQuizzes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/learner"
          element={
            <ProtectedRoute requiredRole="learner">
              <LearnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/learner/lessons"
          element={
            <ProtectedRoute requiredRole="learner">
              <LearnerPage width="wide">
                <LessonCatalog />
              </LearnerPage>
            </ProtectedRoute>
          }
        />
        <Route
          path="/learner/lessons/:id"
          element={
            <ProtectedRoute requiredRole="learner">
              <LearnerPage width="wide">
                <OldPlayerGate />
              </LearnerPage>
            </ProtectedRoute>
          }
        />
        <Route
          path="/learner/learn"
          element={
            <ProtectedRoute requiredRole="learner">
              <LearnPathGate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/learner/recommendations"
          element={
            <ProtectedRoute allowedRoles={['learner', 'parent']}>
              <RoleHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/learner/badges"
          element={
            <ProtectedRoute allowedRoles={['learner', 'parent']}>
              <RoleHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/learner/progress"
          element={
            <ProtectedRoute allowedRoles={['learner', 'parent']}>
              <RoleHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent/child/:childId/pace"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentPace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent/child/:childId/together"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentTogether />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent/child/:childId/subjects"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentSubjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent/child/:childId/subject/:subject"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentSubject />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent/child/:childId/subject/:subject/stuck"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentStuckWalkthrough />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent/child/:childId/subject/:subject/report"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentSubjectReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent/settings"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parent/plans"
          element={
            <ProtectedRoute requiredRole="parent">
              <ParentPlans />
            </ProtectedRoute>
          }
        />
        <Route
          path="/subscription-required"
          element={
            <LazyPage>
              <SubscriptionRequired />
            </LazyPage>
          }
        />
        <Route path="/learner/player" element={<Navigate to="/learner/learn" replace />} />
        <Route
          path="/learner/player/:nodeId"
          element={
            <ProtectedRoute requiredRole="learner">
              <LessonPlayerPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
