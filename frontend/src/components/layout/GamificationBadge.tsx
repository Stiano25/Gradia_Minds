import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Flame, Star, Zap, Award, Sparkles, ChevronRight } from 'lucide-react'
import { useGamificationStore } from '@/store/useGamificationStore'
import { Link } from 'react-router-dom'

export const GamificationBadge = () => {
  const [isOpen, setIsOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)
  const { xp, streakDays, level, levelTitle, nextLevelXp, progressToNextLevel } =
    useGamificationStore()

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  return (
    <div className="relative inline-flex items-center" ref={popoverRef}>
      {/* Clickable Header Widget */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 transition-all cursor-pointer active:scale-95 shadow-xs"
        aria-label="View learner level and streak progress"
      >
        {/* Streak Flame */}
        <div className="flex items-center gap-1 text-orange-600 font-bold text-xs">
          <Flame className="w-4 h-4 fill-orange-500 text-orange-600 animate-pulse" />
          <span>{streakDays}d</span>
        </div>

        <span className="text-amber-300">•</span>

        {/* Level & XP */}
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-[10px] font-black text-amber-950 shadow-2xs">
            {level}
          </div>
          <span
            className="text-xs font-bold text-amber-900 hidden sm:inline"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            {xp} XP
          </span>
        </div>
      </button>

      {/* Popover Card */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-3xl bg-white border-2 border-amber-200 p-4 shadow-2xl z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-600 shadow-xs">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-600" />
                </div>
                <div>
                  <h4
                    className="text-sm font-extrabold text-slate-800"
                    style={{ fontFamily: 'Fredoka, sans-serif' }}
                  >
                    Level {level} • {levelTitle}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {xp} Total Experience Points
                  </p>
                </div>
              </div>
            </div>

            {/* Progress to Next Level */}
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 mb-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600">Next Level</span>
                <span className="text-indigo-600">{nextLevelXp - xp} XP to go</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressToNextLevel}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-indigo-600 rounded-full"
                />
              </div>
            </div>

            {/* Ways to earn */}
            <div className="space-y-1.5 mb-3">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Earn XP by learning
              </p>
              <div className="flex items-center justify-between text-xs py-1 px-2 rounded-xl bg-indigo-50/50 text-indigo-900 font-medium">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  Complete a CBC Lesson
                </span>
                <span className="font-bold text-indigo-700">+50 XP</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 px-2 rounded-xl bg-emerald-50/50 text-emerald-900 font-medium">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-emerald-600" />
                  Take a Practice Quiz
                </span>
                <span className="font-bold text-emerald-700">+25 XP</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 px-2 rounded-xl bg-orange-50/50 text-orange-900 font-medium">
                <span className="flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-600" />
                  Daily Study Streak
                </span>
                <span className="font-bold text-orange-700">+10 XP</span>
              </div>
            </div>

            {/* Link to badges */}
            <Link
              to="/learner/badges"
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>View All Badges & Awards</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
