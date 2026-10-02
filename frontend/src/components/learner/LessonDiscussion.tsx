import { useState, useEffect } from 'react'
import { MessageSquare, ThumbsUp, Send, Sparkles, Reply } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useGamificationStore } from '@/store/useGamificationStore'
import { toast } from '@/store/useToastStore'

export interface DiscussionComment {
  id: string
  authorName: string
  authorRole: 'learner' | 'teacher' | 'admin'
  content: string
  timestamp: string
  likes: number
  likedByUser: boolean
  replies?: DiscussionComment[]
}

interface LessonDiscussionProps {
  lessonId: string
  lessonTitle: string
}

export const LessonDiscussion = ({ lessonId, lessonTitle }: LessonDiscussionProps) => {
  const { user } = useAuthStore()
  const { addXp } = useGamificationStore()
  const [comments, setComments] = useState<DiscussionComment[]>([])
  const [newComment, setNewComment] = useState('')
  const [replyingToId, setReplyingToId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')

  const storageKey = `eduvibe_discussion_${lessonId}`

  // Load comments
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        setComments(JSON.parse(saved))
        return
      }
    } catch (e) {
      console.warn('Could not load discussion:', e)
    }

    // Default seed discussion for engaging learning
    const initialComments: DiscussionComment[] = [
      {
        id: 'c-1',
        authorName: 'Ms. Wanjiku',
        authorRole: 'teacher',
        content: `Welcome to "${lessonTitle}"! Remember to look closely at the step-by-step examples before attempting the practice activity. If you get stuck on any question, ask right here! 💡`,
        timestamp: '2 hours ago',
        likes: 5,
        likedByUser: false,
        replies: [],
      },
      {
        id: 'c-2',
        authorName: 'Brian Otieno',
        authorRole: 'learner',
        content:
          'Question: For the final practice problem, does the denominator stay the same when adding fractions with like units?',
        timestamp: '45 mins ago',
        likes: 3,
        likedByUser: false,
        replies: [
          {
            id: 'r-1',
            authorName: 'Ms. Wanjiku',
            authorRole: 'teacher',
            content:
              'Great question Brian! Yes, when denominators are equal, you only add the numerators. The denominator remains unchanged.',
            timestamp: '30 mins ago',
            likes: 4,
            likedByUser: false,
          },
        ],
      },
    ]
    setComments(initialComments)
  }, [lessonId, lessonTitle, storageKey])

  const saveComments = (updated: DiscussionComment[]) => {
    setComments(updated)
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated))
    } catch (e) {
      console.warn('Could not persist discussion:', e)
    }
  }

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    const comment: DiscussionComment = {
      id: `comment-${Date.now()}`,
      authorName: user?.name || 'Curious Learner',
      authorRole: (user?.role as 'learner' | 'teacher' | 'admin') || 'learner',
      content: newComment.trim(),
      timestamp: 'Just now',
      likes: 0,
      likedByUser: false,
      replies: [],
    }

    const updated = [comment, ...comments]
    saveComments(updated)
    setNewComment('')

    // Gamification reward for participating in discussion!
    addXp(15, 'Discussion Contribution')
    toast.success('Your question or thought was shared with the class! (+15 XP)', 'Posted')
  }

  const handlePostReply = (parentId: string) => {
    if (!replyText.trim()) return

    const reply: DiscussionComment = {
      id: `reply-${Date.now()}`,
      authorName: user?.name || 'Curious Learner',
      authorRole: (user?.role as 'learner' | 'teacher' | 'admin') || 'learner',
      content: replyText.trim(),
      timestamp: 'Just now',
      likes: 0,
      likedByUser: false,
    }

    const updated = comments.map((c) => {
      if (c.id === parentId) {
        return {
          ...c,
          replies: [...(c.replies || []), reply],
        }
      }
      return c
    })

    saveComments(updated)
    setReplyingToId(null)
    setReplyText('')
    addXp(10, 'Discussion Reply')
    toast.success('Reply added! (+10 XP)', 'Replied')
  }

  const handleToggleLike = (id: string, isReply = false, parentId?: string) => {
    if (!isReply) {
      const updated = comments.map((c) => {
        if (c.id === id) {
          const nextLiked = !c.likedByUser
          return {
            ...c,
            likedByUser: nextLiked,
            likes: nextLiked ? c.likes + 1 : Math.max(0, c.likes - 1),
          }
        }
        return c
      })
      saveComments(updated)
    } else if (parentId) {
      const updated = comments.map((c) => {
        if (c.id === parentId && c.replies) {
          return {
            ...c,
            replies: c.replies.map((r) => {
              if (r.id === id) {
                const nextLiked = !r.likedByUser
                return {
                  ...r,
                  likedByUser: nextLiked,
                  likes: nextLiked ? r.likes + 1 : Math.max(0, r.likes - 1),
                }
              }
              return r
            }),
          }
        }
        return c
      })
      saveComments(updated)
    }
  }

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-3xl border-2 border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3
              className="text-base font-bold text-slate-800"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              Class Discussion & Questions
            </h3>
            <p className="text-xs text-slate-500">
              Ask questions and learn together with classmates and teachers
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
          {comments.length} Posts
        </span>
      </div>

      {/* New Post Form */}
      <form onSubmit={handlePostComment} className="space-y-3">
        <textarea
          rows={3}
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={`Have a question or insight about "${lessonTitle}"? Share it here...`}
          className="w-full p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 transition-all resize-none"
          style={{ fontFamily: 'Manrope, sans-serif' }}
        />
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Earn +15 XP for every helpful question or answer!
          </span>
          <button
            type="submit"
            disabled={!newComment.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Post Question</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4 pt-2">
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-3"
          >
            {/* Comment Author Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold text-white ${
                    comment.authorRole === 'teacher'
                      ? 'bg-purple-600'
                      : 'bg-indigo-500'
                  }`}
                >
                  {comment.authorName.charAt(0)}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800">
                    {comment.authorName}
                  </span>
                  {comment.authorRole === 'teacher' && (
                    <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700">
                      Teacher
                    </span>
                  )}
                </div>
              </div>
              <span className="text-[11px] text-slate-400">{comment.timestamp}</span>
            </div>

            {/* Comment Content */}
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-9">
              {comment.content}
            </p>

            {/* Actions: Like & Reply */}
            <div className="flex items-center gap-4 pl-9 text-xs text-slate-500">
              <button
                type="button"
                onClick={() => handleToggleLike(comment.id)}
                className={`inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer ${
                  comment.likedByUser ? 'text-indigo-600 font-bold' : ''
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{comment.likes}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setReplyingToId(replyingToId === comment.id ? null : comment.id)
                }
                className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer font-medium"
              >
                <Reply className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>
            </div>

            {/* Reply Input Box */}
            {replyingToId === comment.id && (
              <div className="pl-9 pt-2 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${comment.authorName}...`}
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handlePostReply(comment.id)
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handlePostReply(comment.id)}
                    className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
                  >
                    Send
                  </button>
                </div>
              </div>
            )}

            {/* Replies Thread */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="pl-9 space-y-2.5 pt-2 border-t border-slate-200/60 mt-2">
                {comment.replies.map((reply) => (
                  <div key={reply.id} className="p-3 rounded-xl bg-white border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        <span>{reply.authorName}</span>
                        {reply.authorRole === 'teacher' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-700">
                            Teacher
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">{reply.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">{reply.content}</p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(reply.id, true, comment.id)}
                        className={`inline-flex items-center gap-1 text-[11px] hover:text-indigo-600 cursor-pointer ${
                          reply.likedByUser ? 'text-indigo-600 font-bold' : 'text-slate-400'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>{reply.likes}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
