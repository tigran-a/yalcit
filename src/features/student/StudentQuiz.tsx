import React, { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loader2, Clock, CheckCircle2, XCircle, Trophy, Sparkles, Flame, Volume2 } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'
import { ThemeToggle } from '../../components/ThemeToggle'
import { computeRemainingSeconds } from '../../lib/securityUtils'

type StudentFlowState = 'answering' | 'submitted' | 'revealed' | 'ended'

export const StudentQuiz: React.FC = () => {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  const { user, profile, loading: authLoading } = useAuth()

  // Session Data States
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [activeQuestion, setActiveQuestion] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)

  // Student Answering States
  const [flowState, setFlowState] = useState<StudentFlowState>('answering')
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [openText, setOpenText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [timeLeft, setTimeLeft] = useState(30)
  const [timerActive, setTimerActive] = useState(false)
  const [realtimeStatus, setRealtimeStatus] = useState<'connecting' | 'connected' | 'error'>('connecting')

  // Grading/Reveal States
  const [correctOptionId, setCorrectOptionId] = useState<string | null>(null)
  const [wasCorrect, setWasCorrect] = useState(false)
  const [pointsGained, setPointsGained] = useState(0)
  const [revealLoading, setRevealLoading] = useState(false)
  const [streak, setStreak] = useState(0)

  // Final Leaderboard States
  const [finalLeaderboard, setFinalLeaderboard] = useState<any[]>([])
  const [myRank, setMyRank] = useState<number | null>(null)
  const [myScore, setMyScore] = useState(0)
  const [fetchingLeaderboard, setFetchingLeaderboard] = useState(false)

  const timerRef = useRef<any>(null)
  const currentQuestionIdRef = useRef<string | null>(null)
  const lastStreakQuestionIdRef = useRef<string | null>(null)

  // Helper handlers to save unsubmitted draft answer to localStorage (persists across tab switches/refreshes)
  const handleSelectOption = (optId: string) => {
    setSelectedOption(optId)
    if (currentQuestionIdRef.current) {
      try {
        localStorage.setItem(`yalcit_draft_${currentQuestionIdRef.current}`, JSON.stringify({ option_id: optId }))
      } catch (e) {}
    }
  }

  const handleOpenTextChange = (text: string) => {
    setOpenText(text)
    if (currentQuestionIdRef.current) {
      try {
        localStorage.setItem(`yalcit_draft_${currentQuestionIdRef.current}`, JSON.stringify({ text }))
      } catch (e) {}
    }
  }

  // 1. Fetch Session Info & Current Question Details
  const fetchActiveQuestionDetails = async (questionId: string, sessId: string) => {
    try {
      setLoading(true)
      
      const isSameQuestion = currentQuestionIdRef.current === questionId

      // Fetch details of the active question and current session reveal status & start timestamp
      const [questionRes, sessionRes] = await Promise.all([
        supabase.from('questions').select('*').eq('id', questionId).single(),
        supabase.from('sessions').select('current_question_revealed, current_question_started_at').eq('id', sessId).single()
      ])

      if (questionRes.error || !questionRes.data) throw questionRes.error || new Error('Question not found')

      const question = questionRes.data
      const isRevealed = sessionRes.data?.current_question_revealed ?? false
      const startedAt = sessionRes.data?.current_question_started_at ?? null

      setActiveQuestion(question)
      currentQuestionIdRef.current = question.id
      setCurrentQuestionIndex(question.sort_order - 1)
      
      // Only reset inputs if moving to a DIFFERENT question
      if (!isSameQuestion) {
        setSelectedOption(null)
        setOpenText('')
        setCorrectOptionId(null)
        setWasCorrect(false)
        setPointsGained(0)
      }
      
      // Check if student has already submitted an answer to this question in THIS session (e.g. on refresh)
      const { data: previousResponse } = await supabase
        .from('responses')
        .select('id, answer')
        .eq('session_id', sessId)
        .eq('question_id', questionId)
        .eq('user_id', user?.id)
        .maybeSingle()

      if (previousResponse) {
        if (question.type === 'multiple_choice') {
          setSelectedOption(previousResponse.answer?.option_id || null)
        } else {
          setOpenText(previousResponse.answer?.text || '')
        }
      } else if (!isSameQuestion) {
        // Check for local draft saved before tab switch/refresh
        const savedDraftStr = localStorage.getItem(`yalcit_draft_${questionId}`)
        if (savedDraftStr) {
          try {
            const parsed = JSON.parse(savedDraftStr)
            if (question.type === 'multiple_choice' && parsed.option_id) {
              setSelectedOption(parsed.option_id)
            } else if (question.type === 'open_ended' && parsed.text) {
              setOpenText(parsed.text)
            }
          } catch (e) {}
        }
      }

      if (isRevealed) {
        setTimerActive(false)
        await handleRevealAnswer(questionId, sessId)
      } else if (previousResponse) {
        setTimerActive(false)
        setFlowState('submitted')
      } else {
        const remaining = computeRemainingSeconds(question.time_limit, startedAt)
        setTimeLeft(remaining)
        if (remaining > 0) {
          setTimerActive(true)
          setFlowState('answering')
        } else {
          setTimerActive(false)
          setFlowState('submitted')
        }
      }
      
    } catch (err: any) {
      console.error('Error fetching question details:', err)
      setError('Could not sync question details.')
    } finally {
      setLoading(false)
    }
  }

  // Fetch final leaderboard & standings when quiz ends
  const fetchFinalLeaderboard = async (sessId: string) => {
    try {
      setFetchingLeaderboard(true)
      const { data: responses, error: err } = await supabase
        .from('responses')
        .select('user_id, nickname, points')
        .eq('session_id', sessId)

      if (err) throw err

      const map: Record<string, { nickname: string; score: number; userId: string }> = {}
      responses?.forEach(r => {
        const uid = r.user_id || r.nickname
        if (!map[uid]) {
          map[uid] = { nickname: r.nickname || 'Student', score: 0, userId: uid }
        }
        map[uid].score += (r.points || 0)
      })

      const sorted = Object.values(map).sort((a, b) => b.score - a.score)
      const ranked = sorted.map((item, index) => ({
        ...item,
        rank: index + 1,
        isMe: item.userId === user?.id
      }))

      setFinalLeaderboard(ranked)

      const me = ranked.find(r => r.isMe)
      if (me) {
        setMyRank(me.rank)
        setMyScore(me.score)
      }
    } catch (e) {
      console.error('Error fetching final student leaderboard:', e)
    } finally {
      setFetchingLeaderboard(false)
    }
  }

  // 2. Initial Setup: fetch session details & join realtime updates
  useEffect(() => {
    if (authLoading) return

    if (!user || !profile) {
      if (code) {
        navigate(`/session/${code.toUpperCase()}`)
      } else {
        navigate('/')
      }
      return
    }

    if (!code) return

    let dbChannel: any = null
    let presenceChannel: any = null

    const init = async () => {
      try {
        setLoading(true)
        
        // Fetch session status and current active question id
        const { data: sessionData, error: sessionErr } = await supabase
          .from('sessions')
          .select('id, quiz_id, current_question_id, status')
          .eq('code', code.toUpperCase())
          .single()

        if (sessionErr || !sessionData) {
          setError('Session not found.')
          setLoading(false)
          return
        }

        setSessionId(sessionData.id)

        // Count total questions in this quiz
        const { count } = await supabase
          .from('questions')
          .select('*', { count: 'exact', head: true })
          .eq('quiz_id', sessionData.quiz_id)

        setTotalQuestions(count || 0)

        // If session is active and has a question, load details
        if (sessionData.status === 'active' && sessionData.current_question_id) {
          await fetchActiveQuestionDetails(sessionData.current_question_id, sessionData.id)
        } else if (sessionData.status === 'ended') {
          setFlowState('ended')
          await fetchFinalLeaderboard(sessionData.id)
        }

        setLoading(false)

        // Track active student presence in the quiz room so presenter knows total participants
        const presenceChannelName = `session_lobby:${code.toUpperCase()}`
        supabase.removeChannel(supabase.channel(presenceChannelName))
        presenceChannel = supabase.channel(presenceChannelName)
        presenceChannel.subscribe(async (status: string) => {
          if (status === 'SUBSCRIBED') {
            await presenceChannel.track({
              user_id: user.id,
              display_name: profile.display_name,
              joined_at: new Date().toISOString(),
            })
          }
        })

        // Subscribe to real-time updates on this session row
        const sessionChannelName = `student_session:${sessionData.id}`
        supabase.removeChannel(supabase.channel(sessionChannelName))
        dbChannel = supabase.channel(sessionChannelName)
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'sessions',
              filter: `id=eq.${sessionData.id}`,
            },
            async (payload) => {
              const updatedSession = payload.new
              
              if (updatedSession.status === 'ended') {
                setFlowState('ended')
                setTimerActive(false)
                await fetchFinalLeaderboard(sessionData.id)
                return
              }

              // A. Presenter navigated to a new question
              if (
                updatedSession.status === 'active' &&
                updatedSession.current_question_id &&
                updatedSession.current_question_id !== currentQuestionIdRef.current
              ) {
                await fetchActiveQuestionDetails(updatedSession.current_question_id, sessionData.id)
              }

              // B. Presenter closed question and revealed correct answer
              if (updatedSession.current_question_revealed && currentQuestionIdRef.current) {
                setTimerActive(false)
                handleRevealAnswer(currentQuestionIdRef.current, sessionData.id)
              }
            }
          )
          .subscribe((status: string) => {
            if (status === 'SUBSCRIBED') {
              setRealtimeStatus('connected')
            } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
              setRealtimeStatus('error')
            }
          })

      } catch (err: any) {
        console.error('Quiz initialization failed:', err)
        setError('Connection error. Please refresh.')
        setLoading(false)
      }
    }

    init()

    return () => {
      if (presenceChannel) supabase.removeChannel(presenceChannel)
      if (dbChannel) supabase.removeChannel(dbChannel)
    }
  }, [code, user, profile, authLoading, navigate])

  // 3. Countdown timer interval logic
  useEffect(() => {
    if (timerActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (timeLeft === 0 && timerActive) {
      setTimerActive(false)
      setFlowState(prev => (prev === 'answering' ? 'submitted' : prev))
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [timeLeft, timerActive])

  // 4. Submit student answer to database
  const handleSubmitAnswer = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!sessionId || !activeQuestion || submitting || flowState !== 'answering') return

    const answerPayload =
      activeQuestion.type === 'multiple_choice'
        ? { option_id: selectedOption }
        : { text: openText.trim() }

    if (activeQuestion.type === 'multiple_choice' && !selectedOption) return
    if (activeQuestion.type === 'open_ended' && !openText.trim()) return

    setSubmitting(true)
    setTimerActive(false)

    try {
      const { error: insertErr } = await supabase.from('responses').insert({
        session_id: sessionId,
        question_id: activeQuestion.id,
        user_id: user?.id,
        nickname: profile?.display_name || 'Guest',
        answer: answerPayload,
      })

      if (insertErr) {
        // Handle duplicate error gracefully (already submitted)
        if (insertErr.code === '23505') {
          setFlowState('submitted')
        } else {
          throw insertErr
        }
      } else {
        setFlowState('submitted')
      }

      if (activeQuestion?.id) {
        try {
          localStorage.removeItem(`yalcit_draft_${activeQuestion.id}`)
        } catch (e) {}
      }
    } catch (err: any) {
      console.error('Submit answer error:', err)
      setError('Could not submit answer. Please retry.')
      setTimerActive(true) // restart timer if submit fails
    } finally {
      setSubmitting(false)
    }
  }

  // 5. Fetch correct answer and grading info once revealed by presenter
  const handleRevealAnswer = async (questionId: string, sessId: string) => {
    setTimerActive(false)
    setRevealLoading(true)
    try {
      // A. Fetch correct answer (unlocked by RLS now that session.current_question_revealed = true)
      const { data: answerData, error: answerErr } = await supabase
        .from('question_answers')
        .select('correct_option_id')
        .eq('question_id', questionId)
        .maybeSingle()

      if (answerErr) throw answerErr
      if (answerData) {
        setCorrectOptionId(answerData.correct_option_id)
      }

      // B. Fetch student's submitted response in THIS session to verify grading from database trigger
      const { data: myResponse, error: responseErr } = await supabase
        .from('responses')
        .select('is_correct, points')
        .eq('session_id', sessId)
        .eq('question_id', questionId)
        .eq('user_id', user?.id)
        .maybeSingle()

      if (responseErr) throw responseErr
      if (myResponse) {
        setWasCorrect(myResponse.is_correct)
        setPointsGained(myResponse.points || 0)
        if (lastStreakQuestionIdRef.current !== questionId) {
          lastStreakQuestionIdRef.current = questionId
          setStreak((prev) => (myResponse.is_correct ? prev + 1 : 0))
        }
      } else {
        setWasCorrect(false) // Did not answer in time
        setPointsGained(0)
        if (lastStreakQuestionIdRef.current !== questionId) {
          lastStreakQuestionIdRef.current = questionId
          setStreak(0)
        }
      }
      
      setFlowState('revealed')
    } catch (err) {
      console.error('Error fetching correct answer reveal:', err)
      setFlowState('revealed')
    } finally {
      setRevealLoading(false)
    }
  }

  if (loading && flowState !== 'revealed') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-bg text-text-primary transition-colors duration-300">
        <Loader2 className="w-10 h-10 animate-spin text-brand-accent mb-4" />
        <p className="text-text-secondary">Syncing quiz details...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-bg text-text-primary text-center transition-colors duration-300">
        <h2 className="text-2xl font-bold mb-3">Quiz Connection Lost</h2>
        <p className="text-text-secondary max-w-md mb-8">{error}</p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-3 font-semibold rounded-xl bg-white/10 dark:bg-white/5 border border-border hover:bg-white/15 dark:hover:bg-white/10 transition-all cursor-pointer"
        >
          Return Home
        </button>
      </div>
    )
  }

  return (
    <div className="relative flex flex-col min-h-[100dvh] p-3 sm:p-6 bg-bg text-text-primary transition-colors duration-300">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-secondary/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-2xl mx-auto flex items-center justify-between mb-3 sm:mb-6 pb-2.5 sm:pb-4 border-b border-border">
        <span className="text-xs font-bold text-text-secondary truncate max-w-[45%]">
          {profile?.display_name}
        </span>
        <div className="flex items-center gap-2 sm:gap-3">
          {streak >= 2 && (
            <span className="text-xs font-extrabold text-amber-500 px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 rounded-full flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-amber-500" />
              {streak}
            </span>
          )}
          {flowState === 'answering' && activeQuestion && (
            <span className="text-xs font-semibold text-text-primary px-3 py-1 bg-white/5 border border-border rounded-full flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-brand-accent animate-pulse" />
              {timeLeft}s
            </span>
          )}
          <ThemeToggle />
        </div>
      </header>

      {/* Main View Port */}
      <main className="relative z-10 w-full max-w-2xl mx-auto flex-grow flex flex-col justify-center">
        {flowState === 'answering' && activeQuestion && (
          /* Answering Options Input screen - Zero-Scroll Mobile Optimized */
          <div className="space-y-3.5 sm:space-y-6 p-4 sm:p-8 rounded-3xl glass-panel animate-glow">
            {/* Visual Countdown Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ease-linear rounded-full ${
                  timeLeft <= 5
                    ? 'bg-brand-error'
                    : timeLeft <= 10
                    ? 'bg-amber-400'
                    : 'bg-gradient-to-r from-brand-primary to-brand-accent'
                }`}
                style={{
                  width: `${activeQuestion.time_limit > 0 ? Math.max(0, Math.min(100, (timeLeft / activeQuestion.time_limit) * 100)) : 0}%`
                }}
              />
            </div>

            <div className="text-center space-y-1.5 sm:space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-primary-light block">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </span>
              <h2 className="text-lg sm:text-2xl font-black text-text-primary leading-snug">{activeQuestion.title}</h2>
              {activeQuestion.image_url && (
                <div className="relative w-full max-w-md mx-auto h-32 sm:h-52 rounded-2xl overflow-hidden border border-border bg-slate-100 dark:bg-white/5 shadow-md flex items-center justify-center">
                  <img 
                    src={activeQuestion.image_url} 
                    alt="Question context" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
              {activeQuestion.audio_url && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary/15 border border-brand-primary/30 text-brand-primary-light text-xs font-bold">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen to the audio on the main screen</span>
                </div>
              )}
            </div>

            {activeQuestion.type === 'multiple_choice' ? (
              /* MCQ layout - 2x2 grid on smartphones so all 4 options + submit fit without scrolling */
              <div className={`grid gap-2.5 sm:gap-3 max-w-lg mx-auto ${
                activeQuestion.options.some((o: any) => o.image_url)
                  ? 'grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-2'
              }`}>
                {activeQuestion.options.map((opt: any) => (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`p-2.5 sm:p-3.5 rounded-2xl border text-left font-bold text-text-primary transition-all duration-200 cursor-pointer flex flex-col justify-center gap-2 ${
                      selectedOption === opt.id
                        ? 'bg-brand-primary/20 border-brand-primary text-brand-primary-light shadow-lg ring-1 ring-brand-primary/50'
                        : 'bg-white/5 dark:bg-white/5 border-border hover:border-brand-primary/30'
                    }`}
                  >
                    {opt.image_url && (
                      <div className="relative w-full h-20 sm:h-28 rounded-xl overflow-hidden bg-slate-100 dark:bg-white/5">
                        <img 
                          src={opt.image_url} 
                          alt={`Option ${opt.id}`} 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-extrabold text-xs flex-shrink-0 ${
                        selectedOption === opt.id
                          ? 'bg-brand-primary text-white'
                          : 'bg-white/10 dark:bg-white/5 text-text-secondary'
                      }`}>
                        {opt.id}
                      </span>
                      <span className="text-xs sm:text-sm leading-tight line-clamp-2 break-words">{opt.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              /* Open Ended layout */
              <form onSubmit={handleSubmitAnswer} className="max-w-md mx-auto w-full space-y-3">
                <input
                  type="text"
                  placeholder="Type your answer here..."
                  value={openText}
                  onChange={(e) => handleOpenTextChange(e.target.value)}
                  className="w-full px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl bg-white/5 dark:bg-white/5 border border-border focus:border-brand-primary/50 text-text-primary text-center text-base sm:text-lg font-medium placeholder:text-text-secondary/40 focus:outline-none transition-all duration-300"
                  maxLength={50}
                  required
                />
              </form>
            )}

            <div className="flex justify-center pt-1 sm:pt-2">
              <button
                onClick={() => handleSubmitAnswer()}
                disabled={submitting || (activeQuestion.type === 'multiple_choice' ? !selectedOption : !openText.trim())}
                className="w-full sm:w-auto min-w-[200px] px-8 py-3 sm:py-3.5 font-bold rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:scale-[1.02] active:scale-[0.98] transition-all text-sm text-white disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none cursor-pointer shadow-md"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
                    Submitting...
                  </>
                ) : (
                  'Submit Answer'
                )}
              </button>
            </div>
          </div>
        )}

        {flowState === 'submitted' && (
          /* Answer Submitted Waiting Screen */
          <div className="p-8 rounded-3xl glass-panel text-center space-y-6 max-w-md mx-auto w-full">
            <Loader2 className="w-12 h-12 text-brand-primary-light animate-spin mx-auto" />
            <h2 className="text-2xl font-black text-text-primary">Answer Submitted!</h2>
            <p className="text-sm text-text-secondary">
              Waiting for classmates to finish or the presenter to reveal the results...
            </p>
          </div>
        )}

        {flowState === 'revealed' && (
          revealLoading ? (
            <div className="p-8 rounded-3xl glass-panel text-center space-y-6 max-w-md mx-auto w-full">
              <Loader2 className="w-12 h-12 text-brand-primary-light animate-spin mx-auto" />
              <h2 className="text-2xl font-black text-text-primary">Syncing Results...</h2>
              <p className="text-sm text-text-secondary">
                Evaluating answer correctness and points...
              </p>
            </div>
          ) : (
            /* Results/Correction Reveal Screen */
            <div className="p-8 rounded-3xl glass-panel animate-glow text-center space-y-8 max-w-md mx-auto w-full">
              {wasCorrect ? (
                <div className="space-y-4">
                  <CheckCircle2 className="w-16 h-16 text-brand-success mx-auto animate-bounce" />
                  <h2 className="text-3xl font-black text-brand-success">Correct!</h2>
                  <p className="text-sm font-bold text-brand-success bg-brand-success/10 px-3 py-1.5 rounded-full inline-block">
                    + {pointsGained} pts!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <XCircle className="w-16 h-16 text-brand-error mx-auto" />
                  <h2 className="text-3xl font-black text-brand-error">Incorrect</h2>
                  <p className="text-sm text-text-secondary">
                    {selectedOption || openText.trim()
                      ? `Oops! Better luck next time.`
                      : 'Time expired! You didn\'t submit an answer.'}
                  </p>
                </div>
              )}

            {correctOptionId && (() => {
              const matchedOpt = activeQuestion?.type === 'multiple_choice'
                ? activeQuestion.options?.find((o: any) => o.id === correctOptionId)
                : null

              return (
                <div className="p-5 rounded-2xl bg-white/5 dark:bg-white/5 border border-border space-y-3">
                  <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                    Correct Answer
                  </span>

                  {activeQuestion?.type === 'multiple_choice' ? (
                    <div className="flex flex-col items-center space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-brand-success/20 text-brand-success font-black text-sm flex items-center justify-center border border-brand-success/30">
                          {correctOptionId}
                        </span>
                        {matchedOpt?.text && (
                          <span className="text-lg font-extrabold text-text-primary">
                            {matchedOpt.text}
                          </span>
                        )}
                      </div>

                      {matchedOpt?.image_url && (
                        <div className="relative w-full max-w-xs aspect-video rounded-xl overflow-hidden border border-border bg-slate-100 dark:bg-white/5 shadow-sm mt-1">
                          <img 
                            src={matchedOpt.image_url} 
                            alt={`Correct option ${correctOptionId}`} 
                            className="w-full h-full object-cover" 
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-2xl font-extrabold text-brand-success block">
                      {correctOptionId}
                    </span>
                  )}
                  {activeQuestion?.explanation && (
                    <div className="pt-3 border-t border-border/40 text-left">
                      <div className="flex items-start gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-brand-accent/15 text-brand-accent text-[9px] font-bold uppercase tracking-wider flex-shrink-0 mt-0.5">
                          💡 Note
                        </span>
                        <p className="text-xs text-text-primary leading-relaxed font-medium">
                          {activeQuestion.explanation}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}

            <div className="flex items-center gap-3 justify-center text-xs text-text-secondary animate-pulse-slow">
              <Loader2 className="w-4 h-4 animate-spin text-brand-primary-light" />
              <span>Waiting for presenter to advance...</span>
            </div>
          </div>
        )
      )}

        {flowState === 'ended' && (
          /* End of Quiz Screen with Leaderboard & Standings */
          <div className="p-8 rounded-3xl glass-panel text-center space-y-8 max-w-xl mx-auto w-full animate-glow">
            {/* Hero Header */}
            <div className="space-y-3">
              <div className="relative inline-block">
                <Trophy className="w-16 h-16 text-yellow-400 mx-auto animate-bounce drop-shadow-md" />
                <Sparkles className="w-6 h-6 text-brand-accent absolute -top-1 -right-2 animate-pulse" />
              </div>
              
              <h2 className="text-3xl font-black text-gradient">Quiz Completed!</h2>
              
              {myRank !== null ? (
                <div className="inline-flex flex-col items-center gap-1 bg-white/5 border border-border px-6 py-3.5 rounded-2xl shadow-inner">
                  <span className="text-[10px] font-extrabold text-text-secondary uppercase tracking-wider">Your Final Standings</span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-brand-primary-light">
                      #{myRank} Place
                    </span>
                    <span className="text-xs font-bold text-brand-success bg-brand-success/10 border border-brand-success/20 px-3 py-1 rounded-full">
                      +{myScore} pts
                    </span>
                  </div>
                  <span className="text-[10px] text-text-secondary">Out of {finalLeaderboard.length} participant{finalLeaderboard.length === 1 ? '' : 's'}</span>
                </div>
              ) : (
                <p className="text-sm text-text-secondary">
                  The presenter has ended the session. Great job participating!
                </p>
              )}
            </div>

            {fetchingLeaderboard ? (
              <div className="flex flex-col items-center gap-2 py-6">
                <Loader2 className="w-8 h-8 animate-spin text-brand-primary-light" />
                <span className="text-xs text-text-secondary font-semibold">Calculating final standings...</span>
              </div>
            ) : (
              <div className="space-y-6 text-left">
                {/* Top 3 Podium Cards */}
                {finalLeaderboard.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-text-secondary text-center">
                      🏆 Winners Podium
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {finalLeaderboard.slice(0, 3).map((student) => {
                        const is1st = student.rank === 1
                        const is2nd = student.rank === 2

                        return (
                          <div
                            key={student.userId || student.nickname}
                            className={`p-3.5 rounded-2xl border text-center relative flex flex-col items-center justify-between transition-all ${
                              student.isMe ? 'ring-2 ring-brand-primary shadow-lg' : ''
                            } ${
                              is1st
                                ? 'bg-amber-500/10 border-amber-500/30'
                                : is2nd
                                ? 'bg-slate-400/10 border-slate-400/30'
                                : 'bg-amber-700/10 border-amber-700/30'
                            }`}
                          >
                            <span className="text-xl mb-1">
                              {is1st ? '🥇' : is2nd ? '🥈' : '🥉'}
                            </span>
                            <span className="text-xs font-black text-text-primary truncate w-full">
                              {student.nickname}
                              {student.isMe && <span className="ml-1 text-[9px] text-brand-primary">(You)</span>}
                            </span>
                            <span className="text-[10px] font-bold text-text-secondary mt-1">
                              {student.score} pts
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Nearby Competitors / Class Standings */}
                {finalLeaderboard.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-text-secondary text-center">
                      📊 Class Standings & Neighbor Ranks
                    </h3>

                    <div className="space-y-2">
                      {(() => {
                        let displayList = []
                        if (myRank && myRank <= 3) {
                          displayList = finalLeaderboard.slice(0, Math.min(5, finalLeaderboard.length))
                        } else if (myRank) {
                          const minIdx = Math.max(0, myRank - 2)
                          const maxIdx = Math.min(finalLeaderboard.length, myRank + 1)
                          displayList = finalLeaderboard.slice(minIdx, maxIdx)
                        } else {
                          displayList = finalLeaderboard.slice(0, 5)
                        }

                        return displayList.map((st) => (
                          <div
                            key={st.userId || st.nickname}
                            className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                              st.isMe
                                ? 'bg-brand-primary/20 border-brand-primary text-text-primary shadow-md font-bold'
                                : 'bg-white/5 border-border text-text-secondary text-xs'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center ${
                                st.isMe ? 'bg-brand-primary text-white' : 'bg-white/10 text-text-secondary'
                              }`}>
                                #{st.rank}
                              </span>
                              <span className="truncate max-w-[160px]">
                                {st.nickname}
                                {st.isMe && <span className="ml-1.5 text-[9px] text-brand-primary-light uppercase font-black">(You)</span>}
                              </span>
                            </div>

                            <span className="font-extrabold text-xs">
                              {st.score} pts
                            </span>
                          </div>
                        ))
                      })()}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="pt-2">
              <button
                onClick={() => navigate('/')}
                className="w-full py-3.5 font-bold rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:scale-[1.02] active:scale-[0.98] transition-all text-sm text-white shadow-lg cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        )}
        {/* Realtime Connection Status Toast */}
        {realtimeStatus !== 'connected' && (
          <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold shadow-lg bg-yellow-500/10 border-yellow-500/20 text-yellow-500">
            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-ping" />
            <span>{realtimeStatus === 'connecting' ? 'Connecting to real-time sync...' : 'Disconnected. Reconnecting...'}</span>
          </div>
        )}
      </main>
    </div>
  )
}
