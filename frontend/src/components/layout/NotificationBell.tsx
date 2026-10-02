import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Check, Sparkles, BookOpen, Award, CheckCircle2, Trash2 } from 'lucide-react'

export interface AppNotification {
  id: string
  title: string
  message: string
  time: string
  read: boolean
  type: 'curriculum' | 'lesson' | 'quiz' | 'badge'
}

const DEFAULT_ADMIN_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    title: 'Curriculum Framework Loaded',
    message: 'KICD Term 2 competency strands and performance indicators are active.',
    time: '10m ago',
    read: false,
    type: 'curriculum',
  },
  {
    id: 'n-2',
    title: 'New AI Lessons Drafted',
    message: 'Grade 4 Mathematics Strand "Numbers" has lessons ready for teacher approval.',
    time: '1h ago',
    read: false,
    type: 'lesson',
  },
  {
    id: 'n-3',
    title: 'Weekly Quiz Report',
    message: '84% class mastery achieved in Grade 6 Science sub-strands.',
    time: '1d ago',
    read: true,
    type: 'quiz',
  },
]

const DEFAULT_LEARNER_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'l-1',
    title: 'Learning Streak Active! 🔥',
    message: 'You have logged in 3 days in a row. Complete 1 more lesson to earn 50 XP!',
    time: '5m ago',
    read: false,
    type: 'badge',
  },
  {
    id: 'l-2',
    title: 'New Practice Quiz Available',
    message: 'Test your understanding on "Multiplication & Division" with 5 quick questions.',
    time: '2h ago',
    read: false,
    type: 'quiz',
  },
  {
    id: 'l-3',
    title: 'Badge Unlocked 🏆',
    message: 'Congratulations! You earned the "Quick Thinker" badge in Mathematics.',
    time: '1d ago',
    read: true,
    type: 'badge',
  },
]

export const NotificationBell = ({ isAdmin }: { isAdmin: boolean }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    isAdmin ? DEFAULT_ADMIN_NOTIFICATIONS : DEFAULT_LEARNER_NOTIFICATIONS
  )
  const dropdownRef = useRef<HTMLDivElement>(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const toggleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    )
  }

  const clearAll = () => {
    setNotifications([])
  }

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'curriculum':
        return <BookOpen className="w-4 h-4 text-indigo-600" />
      case 'lesson':
        return <Sparkles className="w-4 h-4 text-purple-600" />
      case 'badge':
        return <Award className="w-4 h-4 text-amber-600" />
      case 'quiz':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />
      default:
        return <Bell className="w-4 h-4 text-slate-600" />
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-2xl hover:bg-ev-line/50 transition-all relative text-text-secondary hover:text-text-primary cursor-pointer active:scale-95"
        aria-label="View notifications"
        aria-expanded={isOpen}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-black border-2 border-white shadow-xs">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl bg-white border-2 border-slate-200 shadow-2xl z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2">
                <h3
                  className="text-sm font-bold text-slate-800"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-100 text-indigo-700">
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark read
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Clear all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-xs font-semibold text-slate-600">All caught up!</p>
                  <p className="text-[11px]">No notifications right now.</p>
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => toggleRead(item.id)}
                    className={`p-3.5 sm:p-4 flex items-start gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                      !item.read ? 'bg-indigo-50/40' : ''
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-white border border-slate-200 shrink-0 shadow-xs">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <p
                          className={`text-xs font-bold truncate ${
                            !item.read ? 'text-slate-900' : 'text-slate-700'
                          }`}
                        >
                          {item.title}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                        {item.message}
                      </p>
                    </div>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1.5" />
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-2.5 bg-slate-50/80 border-t border-slate-100 text-center">
              <span className="text-[10px] text-slate-400 font-medium">
                EduVibe Activity Feed • Updated in real-time
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
