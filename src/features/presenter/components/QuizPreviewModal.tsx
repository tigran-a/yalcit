import React, { useEffect, useState } from 'react'
import { X, Play, Copy, Loader2, Clock, Check, ListChecks, Volume2, Sparkles } from 'lucide-react'
import { supabase } from '../../../lib/supabaseClient'

interface QuizPreviewModalProps {
  quiz: {
    id: string
    title: string
    category?: string
    tags?: string[]
    is_public?: boolean
  }
  onClose: () => void
  onHost: (quizId: string) => void
  onDuplicate: () => void
  onSoloPractice?: () => void
}

export const QuizPreviewModal: React.FC<QuizPreviewModalProps> = ({
  quiz,
  onClose,
  onHost,
  onDuplicate,
  onSoloPractice,
}) => {
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadQuestions = async () => {
      setLoading(true)
      setError(null)
      try {
        const { data, error: qErr } = await supabase
          .from('questions')
          .select('*, question_answers(correct_option_id)')
          .eq('quiz_id', quiz.id)
          .order('sort_order', { ascending: true })

        if (qErr) throw qErr
        setQuestions(data || [])
      } catch (err: any) {
        console.error('Failed to preview quiz:', err)
        setError('Could not load quiz questions.')
      } finally {
        setLoading(false)
      }
    }

    loadQuestions()
  }, [quiz.id])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl glass-panel border border-border shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-border bg-white/5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-brand-primary-light">
                <ListChecks className="w-3.5 h-3.5" />
                Quiz Preview
              </span>
              {quiz.category && (
                <span className="px-2 py-0.5 rounded-full bg-brand-primary/15 text-brand-primary-light text-[10px] font-bold">
                  {quiz.category}
                </span>
              )}
              <span className="text-[10px] font-bold text-text-secondary">
                {loading ? '...' : `${questions.length} Questions`}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-text-primary leading-snug">
              {quiz.title}
            </h3>
            {Array.isArray(quiz.tags) && quiz.tags.length > 0 && (
              <div className="flex items-center gap-1 flex-wrap pt-0.5">
                {quiz.tags.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-border text-text-secondary"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="p-2 rounded-xl bg-white/5 border border-border hover:bg-white/10 text-text-secondary hover:text-text-primary transition-all cursor-pointer flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Questions Body */}
        <div className="flex-grow overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-brand-primary-light" />
              <span className="text-xs text-text-secondary">Loading questions...</span>
            </div>
          ) : error ? (
            <div className="text-center py-10 text-xs text-brand-error">{error}</div>
          ) : questions.length === 0 ? (
            <div className="text-center py-10 text-xs text-text-secondary">
              This quiz template has no questions yet.
            </div>
          ) : (
            questions.map((q, idx) => {
              const correctAns =
                q.question_answers?.correct_option_id ||
                (Array.isArray(q.question_answers) ? q.question_answers[0]?.correct_option_id : '') ||
                ''

              return (
                <div
                  key={q.id || idx}
                  className="p-4 rounded-2xl bg-white/5 border border-border/80 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                        <span className="text-brand-primary-light">Q{idx + 1}</span>
                        <span>·</span>
                        <span>{q.type === 'multiple_choice' ? 'Multiple Choice' : 'Open Ended'}</span>
                      </div>
                      <p className="text-sm font-bold text-text-primary leading-snug">{q.title}</p>
                    </div>
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-border text-[10px] font-mono font-bold text-text-secondary flex-shrink-0">
                      <Clock className="w-3 h-3" />
                      {q.time_limit || 30}s
                    </span>
                  </div>

                  {q.audio_url && (
                    <div className="p-2.5 rounded-xl bg-white/5 border border-border/60 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-primary-light">
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Audio Clip (Projector)</span>
                      </div>
                      <audio controls preload="metadata" src={q.audio_url} className="w-full h-9" />
                    </div>
                  )}

                  {q.type === 'multiple_choice' && Array.isArray(q.options) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt: any) => {
                        const isRight = correctAns && opt.id === correctAns
                        return (
                          <div
                            key={opt.id}
                            className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 ${
                              isRight
                                ? 'bg-brand-success/15 border-brand-success/40 text-brand-success font-bold'
                                : 'bg-white/5 border-border/60 text-text-secondary'
                            }`}
                          >
                            <span className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black flex-shrink-0 ${
                              isRight ? 'bg-brand-success text-white' : 'bg-white/10 text-text-secondary'
                            }`}>
                              {opt.id}
                            </span>
                            <span className="truncate">{opt.text}</span>
                            {isRight && <Check className="w-3.5 h-3.5 ml-auto flex-shrink-0" />}
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    correctAns && (
                      <div className="px-3 py-2 rounded-xl bg-brand-success/15 border border-brand-success/35 text-xs font-bold text-brand-success inline-flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" />
                        <span>Answer: {correctAns}</span>
                      </div>
                    )
                  )}

                  {q.explanation && (
                    <div className="text-[11px] text-text-secondary bg-white/5 px-3 py-2 rounded-xl border border-border/40">
                      💡 {q.explanation}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 px-6 py-4 border-t border-border bg-white/5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-border hover:bg-white/10 text-xs font-bold text-text-secondary cursor-pointer transition-all"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose()
              onDuplicate()
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-border hover:bg-white/10 text-xs font-bold text-text-primary cursor-pointer transition-all"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Duplicate</span>
          </button>
          {onSoloPractice && (
            <button
              type="button"
              onClick={() => {
                onClose()
                onSoloPractice()
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-primary/15 border border-brand-primary/35 hover:bg-brand-primary/25 text-xs font-bold text-brand-primary-light cursor-pointer transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Solo Practice</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose()
              onHost(quiz.id)
            }}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-xs font-bold cursor-pointer hover:scale-[1.02] transition-all shadow-md"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Host Live Session</span>
          </button>
        </div>
      </div>
    </div>
  )
}
