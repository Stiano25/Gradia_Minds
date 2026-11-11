import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { MagnifyingGlass as Search, BookOpen, SquaresFour as LayoutDashboard, Medal as Award, Sparkle as Sparkles, ChartBar as BarChart3, Stack as Layers, FileText, Question as HelpCircle, Users, Books as Library, ArrowElbowDownLeft as CornerDownLeft } from '@phosphor-icons/react'
import { useAuthStore } from '@/store/useAuthStore'

interface SearchItem {
  id: string
  title: string
  subtitle: string
  path: string
  category: 'Navigation' | 'Curriculum' | 'Action'
  icon: typeof Search
  role?: 'admin' | 'learner' | 'all'
}

const SEARCH_ITEMS: SearchItem[] = [
  // Learner Navigation
  {
    id: 'l-dash',
    title: 'Learner Dashboard',
    subtitle: 'Daily learning journey, quest path & weekly stars',
    path: '/learner',
    category: 'Navigation',
    icon: LayoutDashboard,
    role: 'learner',
  },
  {
    id: 'l-lessons',
    title: 'Lessons',
    subtitle: 'Interactive competency-based lessons and activities',
    path: '/learner/lessons',
    category: 'Curriculum',
    icon: BookOpen,
    role: 'learner',
  },
  {
    id: 'l-progress',
    title: 'Learning Analytics & Progress',
    subtitle: 'Track mastery, stars and performance trajectory',
    path: '/learner/progress',
    category: 'Navigation',
    icon: BarChart3,
    role: 'learner',
  },
  {
    id: 'l-badges',
    title: 'Badges & Star Awards',
    subtitle: 'Gamification awards and competency milestones',
    path: '/learner/badges',
    category: 'Action',
    icon: Award,
    role: 'learner',
  },
  {
    id: 'l-recs',
    title: 'Personalized Recommendations',
    subtitle: 'AI-tailored next lessons and practice topics',
    path: '/learner/recommendations',
    category: 'Action',
    icon: Sparkles,
    role: 'learner',
  },

  // Admin Navigation
  {
    id: 'a-dash',
    title: 'Admin Dashboard',
    subtitle: 'System overview, curriculum flow and platform health',
    path: '/admin',
    category: 'Navigation',
    icon: LayoutDashboard,
    role: 'admin',
  },
  {
    id: 'a-subjects',
    title: 'Subjects & curriculum designs',
    subtitle: 'Manage subjects, upload curriculum PDFs, and extract strands',
    path: '/admin/subjects',
    category: 'Curriculum',
    icon: Layers,
    role: 'admin',
  },
  {
    id: 'a-lessons',
    title: 'Lesson Management & AI Generator',
    subtitle: 'Generate lessons with AI, review and approve drafts',
    path: '/admin/lessons',
    category: 'Curriculum',
    icon: BookOpen,
    role: 'admin',
  },
  {
    id: 'a-strands',
    title: 'Strands & Sub-strands',
    subtitle: 'Curriculum structure by grade',
    path: '/admin/strands',
    category: 'Curriculum',
    icon: Layers,
    role: 'admin',
  },
  {
    id: 'a-notes',
    title: 'Teacher Notes',
    subtitle: 'Study notes, summaries, and revision guides',
    path: '/admin/notes',
    category: 'Curriculum',
    icon: FileText,
    role: 'admin',
  },
  {
    id: 'a-quizzes',
    title: 'Quizzes & Question Bank',
    subtitle: 'Adaptive quizzes, question banks, and assessment rubrics',
    path: '/admin/quizzes',
    category: 'Curriculum',
    icon: HelpCircle,
    role: 'admin',
  },
  {
    id: 'a-knowledge',
    title: 'Exam Knowledge Bank',
    subtitle: 'Past papers and grounding documents for quiz generation',
    path: '/admin/knowledge',
    category: 'Curriculum',
    icon: Library,
    role: 'admin',
  },
  {
    id: 'a-users',
    title: 'User Management',
    subtitle: 'Learners, teachers, administrators and student rosters',
    path: '/admin/users',
    category: 'Action',
    icon: Users,
    role: 'admin',
  },
  {
    id: 'a-analytics',
    title: 'Platform Analytics',
    subtitle: 'Aggregated learner performance, completion rates and insights',
    path: '/admin/analytics',
    category: 'Navigation',
    icon: BarChart3,
    role: 'admin',
  },
]

export const GlobalSearchModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) => {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const currentRole = user?.role === 'admin' ? 'admin' : 'learner'

  const filteredItems = SEARCH_ITEMS.filter((item) => {
    if (item.role && item.role !== 'all' && item.role !== currentRole) {
      return false
    }
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    )
  })

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  const handleSelect = (path: string) => {
    navigate(path)
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex].path)
      }
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-start justify-center pt-16 sm:pt-24 px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="w-full max-w-xl rounded-3xl bg-white border-2 border-slate-200 shadow-2xl overflow-hidden relative z-10"
            onKeyDown={handleKeyDown}
          >
            {/* Search Input Bar */}
            <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-white">
              <Search className="w-5 h-5 text-indigo-600 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons, subjects, strands, or tools..."
                className="w-full bg-transparent text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              />
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-lg bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                ESC
              </span>
            </div>

            {/* Results List */}
            <div className="max-h-96 overflow-y-auto p-2 space-y-1">
              {filteredItems.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <p className="text-sm font-semibold text-slate-600">No results found</p>
                  <p className="text-xs mt-1">Try searching for a subject, strand, or page</p>
                </div>
              ) : (
                filteredItems.map((item, index) => {
                  const Icon = item.icon
                  const isSelected = index === selectedIndex

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item.path)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-indigo-50 border border-indigo-200/80 text-indigo-950'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`p-2 rounded-xl shrink-0 ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p
                            className="text-xs sm:text-sm font-bold truncate"
                            style={{ fontFamily: 'Manrope, sans-serif' }}
                          >
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                          {item.category}
                        </span>
                        {isSelected && (
                          <CornerDownLeft className="w-3.5 h-3.5 text-indigo-600 hidden sm:block" />
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span className="hidden sm:inline">Use ↑ ↓ arrows to navigate, Enter to select</span>
              <span className="text-indigo-600 font-semibold">EduVibe Quick Navigation</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
