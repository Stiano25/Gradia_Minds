import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { ArrowLeft, GraduationCap, Info } from '@phosphor-icons/react'

export const AdminCurriculum = () => {
  const navigate = useNavigate()

  useEffect(() => {
    // Redirect to subjects page since curriculum designs are now managed through subjects
    navigate('/admin/subjects', { replace: true })
  }, [navigate])

  // Show a message while redirecting (or if redirect fails)
  return (
    <div className="adm-rise">
      <div>
        <div>
          <>
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center gap-3">
                <Link
                  to="/admin"
                  className="p-1.5 sm:p-2 rounded-full bg-white border border-adm-line hover:bg-white transition-all"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-brand-ink" />
                </Link>
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-purple flex items-center justify-center ">
                    <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-brand-ink">
                      Curriculum Designs
                    </h1>
                    <p className="text-xs text-adm-muted hidden sm:block">
                      Redirecting to Subjects...
                    </p>
                  </div>
                </div>
              </div>

              {/* Info Message */}
              <div className="bg-brand-purple-10 border border-brand-purple-20 rounded-xl p-4 sm:p-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 sm:w-6 sm:h-6 text-brand-purple flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="text-sm sm:text-base font-semibold text-brand-ink mb-2">
                      Curriculum Designs are Managed Through Subjects
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-ink mb-3">
                      Curriculum designs are now automatically created when you create a subject. Each subject gets its own curriculum design with the format: <strong>Grade{'{number}'}_{'{SubjectName}'}_Curriculum Design</strong>
                    </p>
                    <Link
                      to="/admin/subjects"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-purple text-white font-semibold hover:bg-brand-purple transition-all text-xs sm:text-sm"
                    >
                      Go to Manage Subjects
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        </div>
      </div>
    </div>
  )
}
