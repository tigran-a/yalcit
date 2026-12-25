import React, { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import confetti from 'canvas-confetti'
import {
  Sparkles, Clock, CheckCircle2, XCircle, Trophy, ArrowLeft,
  ArrowRight, RotateCcw, Flame, Play, Presentation, ChevronDown, ChevronUp,
  MessageSquarePlus, Loader2, Volume2
} from 'lucide-react'
import { STARTER_QUIZZES } from '../../data/starterQuizzes'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'
import { ThemeToggle } from '../../components/ThemeToggle'
import { SoundToggle } from '../../components/SoundToggle'
import { playTick, playRevealChime, playVictoryFanfare } from '../../lib/soundEffects'

type PracticePhase = 'intro' | 'answering' | 'revealed' | 'finished'

interface PracticeAttempt {
  questionIndex: number
  userAnswer: string
  correctAnswer: string
  isCorrect: boolean
  pointsEarned: number
}

interface PracticeOption {
  id: string
  text: string
  image_url?: string
}

interface PracticeQuestion {
  id?: string
  type: 'multiple_choice' | 'open_ended'
  title: string
  image_url?: string | null
  audio_url?: string | null
  options: PracticeOption[]
  time_limit: number
  correct_option_id: string
  explanation?: string | null
}

interface PracticeQuizData {
  id?: string
  slug?: string
  title: string
  category: string
  difficulty?: string
  description?: string
  questions: PracticeQuestion[]
  isCustom?: boolean
}

export const SoloPracticeQuiz: React.FC = () => {
  const { slug, quizId } = useParams<{ slug?: string; quizId?: string }>()
  const navigate = useNavigate()
  const { user, profile, loading: authLoading } = useAuth()

  const starterQuiz = slug ? STARTER_QUIZZES.find((q) => q.slug === slug) : undefined
  const [customQuiz, setCustomQuiz] = useState<PracticeQuizData | null>(null)
  const [customLoading, setCustomLoading] = useState<boolean>(!!quizId)
  const [customError, setCustomError] = useState<string | null>(null)

  const quiz: PracticeQuizData | null = quizId
    ? customQuiz
    : starterQuiz
    ? {
        slug: starterQuiz.slug,
        title: starterQuiz.title,
        category: starterQuiz.category,
        difficulty: starterQuiz.difficulty,
        description: starterQuiz.description,
        questions: starterQuiz.questions.map((q) => ({
          type: q.type,
          title: q.title,
          options: q.options,
          time_limit: q.time_limit,
          correct_option_id: q.correct_option_id,
          explanation: q.explanation,
        })),
        isCustom: false,
      }
    : null

  const [phase, setPhase] = useState<PracticePhase>('intro')
  const [speedScoring, setSpeedScoring] = useState(true)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [openText, setOpenText] = useState('')
  const [timeLeft, setTimeLeft] = useState(20)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [lastPoints, setLastPoints] = useState(0)
  const [lastCorrect, setLastCorrect] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [attempts, setAttempts] = useState<PracticeAttempt[]>([])
  const [showReview, setShowReview] = useState(false)

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeQ = quiz?.questions[currentIdx]

  // Load custom presenter quiz from Supabase when /practice/quiz/:quizId is used
  useEffect(() => {
    if (!quizId) {
      setCustomQuiz(null)
      setCustomLoading(false)
      setCustomError(null)
      return
    }
    if (authLoading) return

    let cancelled = false
    const loadCustomQuiz = async () => {
      setCustomLoading(true)
      setCustomError(null)
      setCustomQuiz(null)

      if (!user) {
        if (!cancelled) {
          setCustomError('Please sign in to your Presenter account to play your own quizzes in Solo Self-Challenge mode.')
          setCustomLoading(false)
        }
        return
      }

      try {
        const [{ data: quizRow, error: qzErr }, { data: questionRows, error: qErr }] = await Promise.all([
          supabase.from('quizzes').select('id, title, category, folder').eq('id', quizId).single(),
          supabase.from('questions').select('*, question_answers(correct_option_id)').eq('quiz_id', quizId).order('sort_order', { ascending: true }),
        ])

        if (qzErr || !quizRow) {
          throw new Error('Quiz not found or you do not have access to it.')
        }
        if (qErr) {
          throw new Error('Could not load questions for this quiz.')
        }
        if (!questionRows || questionRows.length === 0) {
          throw new Error('This quiz does not have any questions yet.')
        }

        interface QuestionRow {
          id?: string
          type?: string
          title: string
          image_url?: string | null
          audio_url?: string | null
          options?: PracticeOption[] | null
          time_limit?: number | null
          explanation?: string | null
          question_answers?: { correct_option_id?: string } | { correct_option_id?: string }[] | null
        }

        const mappedQuestions: PracticeQuestion[] = (questionRows as QuestionRow[]).map((q) => {
          const correctAns =
            (Array.isArray(q.question_answers) ? q.question_answers[0]?.correct_option_id : q.question_answers?.correct_option_id) ||
            ''
          return {
            id: q.id,
            type: q.type === 'open_ended' ? 'open_ended' : 'multiple_choice',
            title: q.title,
            image_url: q.image_url || null,
            audio_url: q.audio_url || null,
            options: Array.isArray(q.options) ? q.options : [],
            time_limit: typeof q.time_limit === 'number' && Number.isFinite(q.time_limit) && q.time_limit > 0 ? q.time_limit : 30,
            correct_option_id: correctAns,
            explanation: q.explanation || null,
          }
        })

        const hasAnswerKeys = mappedQuestions.some((q) => q.correct_option_id.trim().length > 0)
        if (!hasAnswerKeys) {
          throw new Error('Answer keys are protected for quizzes owned by other presenters. Duplicate this quiz to My Quizzes to play it solo!')
        }

        if (!cancelled) {
          setCustomQuiz({
            id: quizRow.id,
            title: quizRow.title,
            category: quizRow.category || 'General',
            description: quizRow.folder ? `Folder: ${quizRow.folder}` : 'Play through your quiz at your own pace with images, audio clues, and instant feedback.',
            questions: mappedQuestions,
            isCustom: true,
          })
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setCustomError(err instanceof Error ? err.message : 'Could not load quiz for Solo Self-Challenge.')
        }
      } finally {
        if (!cancelled) {
          setCustomLoading(false)
        }
      }
    }

    loadCustomQuiz()
    return () => {
      cancelled = true
    }
  }, [quizId, user, authLoading])

  // Reset state whenever the slug or quizId changes
  useEffect(() => {
    setPhase('intro')
    setCurrentIdx(0)
    setSelectedOption(null)
    setOpenText('')
    setScore(0)
    setStreak(0)
    setBestStreak(0)
    setLastPoints(0)
    setLastCorrect(false)
    setTimedOut(false)
    setAttempts([])
    setShowReview(false)
  }, [slug, quizId])

  // Countdown loop while answering
  useEffect(() => {
    if (phase !== 'answering' || !activeQ) return

    if (timeLeft > 0) {
      if (timeLeft <= 5) {
        playTick(timeLeft <= 2)
      }
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else {
      finalizeQuestion(true)
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [phase, timeLeft, activeQ])

  // Keyboard shortcuts during practice
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!quiz || !activeQ) return
      const tag = (e.target as HTMLElement)?.tagName
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'AUDIO'

      if (phase === 'revealed' && !inInput && (e.key === 'ArrowRight' || e.key === 'Enter')) {
        e.preventDefault()
        handleNextQuestion()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, currentIdx, quiz, activeQ])

  if (quizId && (authLoading || customLoading)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg text-text-primary gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-brand-primary-light" />
        <p className="text-sm font-semibold text-text-secondary">Loading Solo Self-Challenge...</p>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg text-text-primary text-center space-y-6">
        <Sparkles className="w-12 h-12 text-brand-accent" />
        <div className="space-y-2 max-w-md">
          <h1 className="text-2xl font-black">
            {quizId ? 'Cannot Open Quiz Solo' : 'Starter Quiz Not Found'}
          </h1>
          <p className="text-sm text-text-secondary">
            {customError || 'Choose one of our free ready-to-play interactive demos below, or return to join a live room.'}
          </p>
        </div>
        {!quizId && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full">
            {STARTER_QUIZZES.slice(0, 4).map((item) => (
              <Link
                key={item.slug}
                to={`/practice/${item.slug}`}
                className="p-4 rounded-2xl glass-panel border border-border hover:border-brand-primary/50 text-left transition-all"
              >
                <div className="font-bold text-sm text-text-primary truncate">{item.title}</div>
                <div className="text-[11px] text-text-secondary mt-1">{item.category} · 10 Questions</div>
              </Link>
            ))}
          </div>
        )}
        <div className="flex items-center gap-3">
          {quizId && (
            <button
              type="button"
              onClick={() => navigate(user ? '/presenter/dashboard' : '/presenter/auth')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-sm font-bold cursor-pointer"
            >
              {user ? 'Back to My Quizzes' : 'Sign In as Presenter'}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`px-6 py-3 rounded-xl text-sm font-bold cursor-pointer ${
              quizId
                ? 'bg-white/5 border border-border text-text-primary hover:bg-white/10'
                : 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white'
            }`}
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  const startQuiz = () => {
    setCurrentIdx(0)
    setScore(0)
    setStreak(0)
    setBestStreak(0)
    setAttempts([])
    setSelectedOption(null)
    setOpenText('')
    setTimedOut(false)
    setShowReview(false)
    setTimeLeft(quiz.questions[0].time_limit)
    setPhase('answering')
  }

  const finalizeQuestion = (wasTimeout: boolean) => {
    if (!activeQ || phase !== 'answering') return
    if (timerRef.current) clearTimeout(timerRef.current)

    let submittedVal = ''
    let isCorrect = false

    if (!wasTimeout) {
      if (activeQ.type === 'multiple_choice') {
        submittedVal = selectedOption || ''
        isCorrect = submittedVal === activeQ.correct_option_id
      } else {
        submittedVal = openText.trim()
        isCorrect = activeQ.correct_option_id
          ? submittedVal.toLowerCase() === activeQ.correct_option_id.trim().toLowerCase()
          : false
      }
    }

    let pts = 0
    if (isCorrect) {
      if (speedScoring && activeQ.time_limit > 0) {
        const elapsed = Math.max(0, activeQ.time_limit - timeLeft)
        pts = Math.max(500, Math.min(1000, Math.round(1000 - (elapsed / activeQ.time_limit) * 500)))
      } else {
        pts = 100
      }
    }

    const nextStreak = isCorrect ? streak + 1 : 0
    setScore((prev) => prev + pts)
    setStreak(nextStreak)
    setBestStreak((prev) => Math.max(prev, nextStreak))
    setLastPoints(pts)
    setLastCorrect(isCorrect)
    setTimedOut(wasTimeout)

    const correctDisplay =
      activeQ.type === 'multiple_choice'
        ? `${activeQ.correct_option_id} — ${activeQ.options.find((o) => o.id === activeQ.correct_option_id)?.text || ''}`
        : activeQ.correct_option_id

    const userDisplay =
      wasTimeout
        ? 'No answer (time expired)'
        : activeQ.type === 'multiple_choice'
        ? `${submittedVal} — ${activeQ.options.find((o) => o.id === submittedVal)?.text || ''}`
        : submittedVal

    setAttempts((prev) => [
      ...prev,
      {
        questionIndex: currentIdx,
        userAnswer: userDisplay,
        correctAnswer: correctDisplay,
        isCorrect,
        pointsEarned: pts,
      },
    ])

    playRevealChime()
    setPhase('revealed')
  }

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!activeQ || phase !== 'answering') return
    if (activeQ.type === 'multiple_choice' && !selectedOption) return
    if (activeQ.type === 'open_ended' && !openText.trim()) return
    finalizeQuestion(false)
  }

  const handleNextQuestion = () => {
    if (currentIdx + 1 < quiz.questions.length) {
      const nextIndex = currentIdx + 1
      setCurrentIdx(nextIndex)
      setSelectedOption(null)
      setOpenText('')
      setTimedOut(false)
      setTimeLeft(quiz.questions[nextIndex].time_limit)
      setPhase('answering')
    } else {
      setPhase('finished')
      playVictoryFanfare()
      confetti({ particleCount: 120, spread: 75, origin: { y: 0.6 } })
    }
  }

  const handleHostLive = () => {
    if (user && profile?.role === 'presenter') {
      if (quiz.isCustom && quiz.id) {
        navigate('/presenter/dashboard', { state: { hostQuizId: quiz.id } })
      } else {
        navigate('/presenter/dashboard', { state: { installStarterSlug: quiz.slug } })
      }
    } else {
      navigate('/presenter/auth')
    }
  }

  const correctTotal = attempts.filter((a) => a.isCorrect).length
  const accuracyPct = quiz.questions.length > 0 ? Math.round((correctTotal / quiz.questions.length) * 100) : 0
  const progressPct = activeQ && activeQ.time_limit > 0 ? Math.max(0, Math.min(100, (timeLeft / activeQ.time_limit) * 100)) : 0

  return (
    <div className="relative flex flex-col min-h-[100dvh] p-4 sm:p-6 bg-bg text-text-primary transition-colors duration-300">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-secondary/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />

      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-3xl mx-auto flex items-center justify-between gap-3 mb-5 pb-3 border-b border-border">
        <button
          type="button"
          onClick={() => navigate(quiz.isCustom ? '/presenter/dashboard' : '/')}
          className="flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{quiz.isCustom ? 'Dashboard' : 'Home'}</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {phase !== 'intro' && (
            <>
              {streak >= 2 && (
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-500 text-xs font-extrabold">
                  <Flame className="w-3.5 h-3.5 fill-amber-500" />
                  {streak}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-brand-primary/15 border border-brand-primary/30 text-brand-primary-light text-xs font-extrabold font-mono">
                {score} pts
              </span>
            </>
          )}
          <SoundToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 w-full max-w-2xl mx-auto flex-grow flex flex-col justify-center">
        {phase === 'intro' && (
          <div className="p-6 sm:p-8 rounded-3xl glass-panel animate-glow space-y-6 text-center">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-brand-primary/15 border border-brand-primary/30 text-brand-primary-light text-[11px] font-bold">
                {quiz.category}
              </span>
              {quiz.difficulty && (
                <span className="px-3 py-1 rounded-full bg-white/5 border border-border text-text-secondary text-[11px] font-bold">
                  {quiz.difficulty}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-white/5 border border-border text-text-secondary text-[11px] font-bold">
                {quiz.questions.length} Questions
              </span>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-accent block">
                {quiz.isCustom ? 'Solo Self-Challenge Mode' : 'Instant Solo Practice Mode · No Account Needed'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-text-primary leading-tight">
                {quiz.title}
              </h1>
              <p className="text-sm text-text-secondary max-w-lg mx-auto">
                {quiz.description}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-border flex items-center justify-between text-left max-w-md mx-auto">
              <div>
                <div className="text-xs font-bold text-text-primary">Speed Bonus Scoring</div>
                <div className="text-[11px] text-text-secondary">
                  {speedScoring ? 'Up to 1,000 pts for fast answers' : 'Flat 100 pts per correct answer'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSpeedScoring(!speedScoring)}
                aria-label="Toggle speed bonus scoring"
                className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer flex-shrink-0 ${
                  speedScoring ? 'bg-brand-primary' : 'bg-white/20'
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                    speedScoring ? 'right-1' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={startQuiz}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-extrabold text-sm shadow-lg shadow-brand-primary/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start Solo Practice</span>
              </button>
              <button
                type="button"
                onClick={handleHostLive}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-white/5 border border-border hover:border-brand-primary/40 text-xs font-bold text-text-primary transition-all cursor-pointer"
              >
                <Presentation className="w-4 h-4 text-brand-accent" />
                <span>Host Live for Class</span>
              </button>
            </div>
          </div>
        )}

        {phase === 'answering' && activeQ && (
          <div className="p-5 sm:p-8 rounded-3xl glass-panel animate-glow space-y-5">
            {/* Timer & Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-brand-primary-light uppercase tracking-wider">
                  Question {currentIdx + 1} of {quiz.questions.length}
                </span>
                <span className={`flex items-center gap-1.5 font-mono ${
                  timeLeft <= 5 ? 'text-brand-error animate-pulse' : 'text-text-primary'
                }`}>
                  <Clock className="w-3.5 h-3.5" />
                  {timeLeft}s
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ease-linear rounded-full ${
                    timeLeft <= 5
                      ? 'bg-brand-error'
                      : timeLeft <= 10
                      ? 'bg-amber-400'
                      : 'bg-gradient-to-r from-brand-primary to-brand-accent'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <h2 className="text-lg sm:text-2xl font-black text-text-primary text-center leading-snug pt-1">
              {activeQ.title}
            </h2>

            {activeQ.image_url && (
              <div className="relative w-full max-w-lg mx-auto aspect-video rounded-2xl overflow-hidden border border-border bg-slate-100 dark:bg-white/5 shadow-md flex items-center justify-center">
                <img
                  src={activeQ.image_url}
                  alt="Question visual"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>
            )}

            {activeQ.audio_url && (
              <div className="max-w-lg mx-auto w-full p-3.5 rounded-2xl border border-brand-primary/30 bg-brand-primary/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-primary-light">
                  <Volume2 className="w-4 h-4" />
                  <span>Audio Clue</span>
                </div>
                <audio
                  key={activeQ.id || currentIdx}
                  controls
                  preload="auto"
                  src={activeQ.audio_url}
                  className="w-full h-10"
                />
              </div>
            )}

            {activeQ.type === 'multiple_choice' ? (
              <div className={`grid gap-3 ${
                activeQ.options.some((o) => o.image_url)
                  ? 'grid-cols-2'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}>
                {activeQ.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOption(opt.id)}
                    className={`p-3 sm:p-3.5 rounded-2xl border text-left font-bold transition-all cursor-pointer flex ${
                      opt.image_url ? 'flex-col gap-2' : 'items-center gap-3'
                    } ${
                      selectedOption === opt.id
                        ? 'bg-brand-primary/20 border-brand-primary text-brand-primary-light shadow-lg ring-1 ring-brand-primary/50'
                        : 'bg-white/5 border-border hover:border-brand-primary/40 text-text-primary'
                    }`}
                  >
                    {opt.image_url && (
                      <div className="relative w-full h-24 sm:h-32 rounded-xl overflow-hidden bg-slate-100 dark:bg-white/5">
                        <img
                          src={opt.image_url}
                          alt={`Option ${opt.id}`}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-2.5">
                      <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-extrabold text-xs flex-shrink-0 ${
                        selectedOption === opt.id
                          ? 'bg-brand-primary text-white'
                          : 'bg-white/10 text-text-secondary'
                      }`}>
                        {opt.id}
                      </span>
                      <span className="text-xs sm:text-sm leading-snug break-words">{opt.text}</span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="max-w-md mx-auto w-full">
                <input
                  type="text"
                  autoFocus
                  placeholder="Type your answer and press Enter..."
                  value={openText}
                  onChange={(e) => setOpenText(e.target.value)}
                  maxLength={60}
                  className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-border focus:border-brand-primary/60 text-center text-lg font-semibold text-text-primary placeholder:text-text-secondary/40 focus:outline-none"
                />
              </form>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={activeQ.type === 'multiple_choice' ? !selectedOption : !openText.trim()}
                className="w-full sm:w-auto min-w-[210px] px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-sm hover:scale-[1.02] active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer shadow-md"
              >
                Check Answer
              </button>
            </div>
          </div>
        )}

        {phase === 'revealed' && activeQ && (
          <div className="p-6 sm:p-8 rounded-3xl glass-panel animate-glow text-center space-y-6">
            {lastCorrect ? (
              <div className="space-y-3">
                <CheckCircle2 className="w-14 h-14 text-brand-success mx-auto animate-bounce" />
                <h2 className="text-3xl font-black text-brand-success">Correct!</h2>
                <span className="inline-block text-xs font-extrabold text-brand-success bg-brand-success/15 border border-brand-success/30 px-3 py-1 rounded-full">
                  +{lastPoints} pts
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                <XCircle className="w-14 h-14 text-brand-error mx-auto" />
                <h2 className="text-3xl font-black text-brand-error">
                  {timedOut ? 'Time Expired' : 'Not Quite'}
                </h2>
                <p className="text-xs text-text-secondary">
                  {timedOut ? 'Watch the countdown bar and answer faster on the next one!' : 'Review the explanation below and keep going!'}
                </p>
              </div>
            )}

            <div className="p-5 rounded-2xl bg-white/5 border border-border space-y-3 text-left">
              <div className="text-[10px] font-bold uppercase tracking-wider text-text-secondary text-center">
                Correct Answer
              </div>
              {activeQ.type === 'multiple_choice' ? (
                <div className="flex items-center justify-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-brand-success/20 text-brand-success font-black text-sm flex items-center justify-center border border-brand-success/30">
                    {activeQ.correct_option_id}
                  </span>
                  <span className="text-lg font-extrabold text-text-primary">
                    {activeQ.options.find((o) => o.id === activeQ.correct_option_id)?.text}
                  </span>
                </div>
              ) : (
                <div className="text-2xl font-extrabold text-brand-success text-center">
                  {activeQ.correct_option_id}
                </div>
              )}

              {activeQ.explanation && (
                <div className="pt-3 border-t border-border/50 flex items-start gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-brand-accent/15 text-brand-accent text-[10px] font-bold uppercase tracking-wider flex-shrink-0 mt-0.5">
                    💡 Explanation
                  </span>
                  <p className="text-xs text-text-primary leading-relaxed font-medium">
                    {activeQ.explanation}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-lg"
            >
              <span>{currentIdx + 1 < quiz.questions.length ? 'Next Question' : 'View Final Score'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {phase === 'finished' && (
          <div className="p-6 sm:p-8 rounded-3xl glass-panel animate-glow space-y-6 text-center">
            <div className="space-y-2">
              <Trophy className="w-14 h-14 text-amber-400 mx-auto animate-bounce" />
              <h2 className="text-3xl font-black text-gradient">Practice Complete!</h2>
              <p className="text-xs text-text-secondary">{quiz.title}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-white/5 border border-border">
                <div className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Score</div>
                <div className="text-xl sm:text-2xl font-black text-brand-primary-light font-mono mt-1">{score}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-border">
                <div className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Accuracy</div>
                <div className="text-xl sm:text-2xl font-black text-brand-success mt-1">{accuracyPct}%</div>
                <div className="text-[10px] text-text-secondary">{correctTotal}/{quiz.questions.length}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-border">
                <div className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Best Streak</div>
                <div className="text-xl sm:text-2xl font-black text-amber-400 mt-1">🔥 {bestStreak}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startQuiz}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 border border-border hover:bg-white/10 text-xs font-bold text-text-primary cursor-pointer transition-all"
              >
                <RotateCcw className="w-4 h-4 text-brand-accent" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => setShowReview(!showReview)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 border border-border hover:bg-white/10 text-xs font-bold text-text-primary cursor-pointer transition-all"
              >
                {showReview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                <span>{showReview ? 'Hide Review' : 'Review Answers'}</span>
              </button>
              <button
                type="button"
                onClick={handleHostLive}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-xs font-bold cursor-pointer hover:scale-[1.02] transition-all shadow-lg"
              >
                <Presentation className="w-4 h-4" />
                <span>Host Live for Your Class →</span>
              </button>
            </div>

            {showReview && (
              <div className="space-y-3 text-left pt-2 max-h-[360px] overflow-y-auto pr-1">
                {attempts.map((a, idx) => {
                  const q = quiz.questions[a.questionIndex]
                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border space-y-1.5 text-xs ${
                        a.isCorrect ? 'bg-brand-success/10 border-brand-success/30' : 'bg-brand-error/10 border-brand-error/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-extrabold text-text-primary">
                          Q{idx + 1}. {q.title}
                        </span>
                        <span className={`font-mono font-bold flex-shrink-0 ${a.isCorrect ? 'text-brand-success' : 'text-brand-error'}`}>
                          {a.isCorrect ? `+${a.pointsEarned}` : '0 pts'}
                        </span>
                      </div>
                      <div className="text-[11px] text-text-secondary">
                        Your answer: <span className="font-semibold text-text-primary">{a.userAnswer}</span>
                        {!a.isCorrect && (
                          <> · Correct: <span className="font-bold text-brand-success">{a.correctAnswer}</span></>
                        )}
                      </div>
                      {q.explanation && (
                        <div className="text-[11px] text-text-secondary/90 italic">
                          💡 {q.explanation}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            <div className="pt-2 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-2">
              <Link
                to={quiz.isCustom ? '/presenter/dashboard' : '/'}
                className="text-xs font-bold text-brand-primary-light hover:underline"
              >
                {quiz.isCustom ? '← Back to My Quizzes' : '← Explore all 8 starter quizzes or join a live classroom session'}
              </Link>
              <a
                href="https://github.com/tigran-a/yalcit/issues/new/choose"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-secondary hover:text-brand-primary-light transition-colors"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Have feedback or want to suggest a quiz?</span>
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
