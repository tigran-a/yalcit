import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom'
import {
  Sparkles, ArrowRight, AlertCircle, Loader2, Presentation,
  Play, Users, BarChart3, FileCode2, ShieldCheck, ExternalLink, MessageSquarePlus
} from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../contexts/AuthContext'
import { ThemeToggle } from '../../components/ThemeToggle'
import { HelpGuideModal } from '../../components/HelpGuideModal'
import { STARTER_QUIZZES } from '../../data/starterQuizzes'

export const JoinSession: React.FC = () => {
  const { code: urlCode } = useParams<{ code?: string }>()
  const location = useLocation()
  const navigate = useNavigate()

  const [code, setCode] = useState(urlCode || location.state?.code || '')
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  useEffect(() => {
    if (urlCode) {
      setCode(urlCode.toUpperCase())
    } else if (location.state?.code) {
      setCode(location.state.code.toUpperCase())
    }
  }, [urlCode, location.state])

  const { user, profile, signInAnonymously } = useAuth()

  const handlePresenterPortal = () => {
    if (user && profile?.role === 'presenter') {
      navigate('/presenter/dashboard')
    } else {
      navigate('/presenter/auth')
    }
  }

  const handleHostStarterQuiz = (slug: string) => {
    if (user && profile?.role === 'presenter') {
      navigate('/presenter/dashboard', { state: { installStarterSlug: slug } })
    } else {
      navigate('/presenter/auth')
    }
  }

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const cleanedCode = code.trim().toUpperCase()
    const cleanedNickname = nickname.trim()

    if (!cleanedCode || !cleanedNickname) {
      setError('Please fill in both the session code and your nickname.')
      return
    }

    if (cleanedCode.length < 4) {
      setError('Session code must be at least 4 characters long.')
      return
    }

    setLoading(true)

    try {
      // 1. Verify session exists and is joinable (status: 'waiting' or 'active')
      const { data: session, error: sessionError } = await supabase
        .from('sessions')
        .select('id, status')
        .eq('code', cleanedCode)
        .maybeSingle()

      if (sessionError) throw sessionError

      if (!session) {
        setError('No active session found with this code. Please double-check.')
        setLoading(false)
        return
      }

      if (session.status === 'ended') {
        setError('This session has already ended.')
        setLoading(false)
        return
      }

      // 2. Perform anonymous authentication (reuses active anon user if present)
      await signInAnonymously(cleanedNickname)

      // 3. Navigate: If session is already active, jump directly to the live quiz!
      if (session.status === 'active') {
        navigate(`/session/${cleanedCode}/quiz`, { state: { sessionId: session.id } })
      } else {
        navigate(`/session/${cleanedCode}/lobby`, { state: { sessionId: session.id } })
      }
    } catch (err: any) {
      console.error('Error joining session:', err)
      setError(err.message || 'An unexpected error occurred while joining.')
    } finally {
      setLoading(false)
    }
  }

  const starterCategories = ['All', ...Array.from(new Set(STARTER_QUIZZES.map((q) => q.category)))]
  const visibleStarterQuizzes =
    selectedCategory === 'All'
      ? STARTER_QUIZZES
      : STARTER_QUIZZES.filter((q) => q.category === selectedCategory)

  const showLandingShowcase = !urlCode

  const scrollToDemos = () => {
    document.getElementById('starter-demos')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="relative flex flex-col items-center min-h-screen px-4 py-6 sm:p-8 bg-bg text-text-primary selection:bg-brand-primary selection:text-white transition-colors duration-300 overflow-x-hidden">
      {/* Background glow animations */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-secondary/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />

      {/* Top Navigation Controls */}
      <header className="relative z-20 w-full max-w-6xl mx-auto flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-accent" />
          <span className="text-base font-black tracking-wider text-gradient">YALCIT</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {showLandingShowcase && (
            <button
              type="button"
              onClick={scrollToDemos}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-brand-primary/15 border border-brand-primary/30 hover:bg-brand-primary/25 text-xs font-bold text-brand-primary-light transition-all duration-300 cursor-pointer active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Solo Demos (8)</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePresenterPortal}
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-white/5 border border-border hover:border-brand-primary/40 hover:bg-white/10 text-xs font-bold text-text-primary transition-all duration-300 shadow-md cursor-pointer active:scale-95"
          >
            <Presentation className="w-4 h-4 text-brand-primary-light" />
            <span>{user && profile?.role === 'presenter' ? 'Presenter Dashboard' : 'Host a Quiz'}</span>
          </button>
          <HelpGuideModal />
          <ThemeToggle />
        </div>
      </header>

      {/* Hero: Side-by-side Join + Instant Demos on / , single centered Join card on /session/:code */}
      <div className={showLandingShowcase ? 'relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-start gap-6 lg:gap-8' : 'relative z-10 w-full max-w-md my-auto'}>
        {/* Join Live Session Card */}
        <div className={`${showLandingShowcase ? 'lg:col-span-5' : ''} p-7 sm:p-8 rounded-3xl glass-panel animate-glow`}>
          <div className="flex flex-col items-center mb-6">
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className="w-8 h-8 text-brand-accent animate-bounce" />
              <h1 className="text-3xl font-extrabold tracking-wider text-gradient">YALCIT</h1>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-primary-light mb-2 text-center">
              Yet Another Live Classroom Interaction Tool
            </span>
            <p className="text-sm text-text-secondary text-center">
              Enter a room code to join a live classroom session — no student account needed.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 p-4 mb-6 rounded-2xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-sm animate-pulse-slow">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label htmlFor="session-code" className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">
                Session Code
              </label>
              <input
                id="session-code"
                type="text"
                placeholder="e.g. ROOM42"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete="one-time-code"
                className="w-full px-5 py-3.5 rounded-2xl bg-white/5 dark:bg-white/5 border border-border focus:border-brand-primary/50 text-center text-xl font-bold tracking-widest text-text-primary placeholder:text-text-secondary/40 placeholder:tracking-normal focus:outline-none transition-all duration-300 uppercase"
                disabled={loading}
                maxLength={12}
              />
            </div>

            <div>
              <label htmlFor="nickname" className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">
                Your Nickname
              </label>
              <input
                id="nickname"
                type="text"
                placeholder="e.g. CaptainAwesome"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                autoComplete="nickname"
                className="w-full px-5 py-3.5 rounded-2xl bg-white/5 dark:bg-white/5 border border-border focus:border-brand-primary/50 text-center text-lg font-medium text-text-primary placeholder:text-text-secondary/40 focus:outline-none transition-all duration-300"
                disabled={loading}
                maxLength={20}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center gap-2.5 px-6 py-4 font-bold rounded-2xl bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primary-light hover:to-brand-secondary transition-all duration-300 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none cursor-pointer text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  Enter Lobby
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-border/60 flex flex-col items-center gap-2.5 text-center">
            {showLandingShowcase && (
              <button
                type="button"
                onClick={scrollToDemos}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 border border-border hover:border-brand-primary/40 hover:bg-white/10 text-xs font-bold text-brand-primary-light transition-all cursor-pointer"
              >
                No room code? Try 8 Free Solo Demos ↓
              </button>
            )}
            <button
              type="button"
              onClick={handlePresenterPortal}
              className="text-xs font-semibold text-text-secondary hover:text-brand-primary-light transition-colors cursor-pointer"
            >
              Are you a teacher? <span className="font-bold text-brand-primary-light underline underline-offset-4">Open Presenter Portal →</span>
            </button>
          </div>
        </div>

        {/* Above-the-Fold Instant Solo Demo Showcase Panel (Root / only) */}
        {showLandingShowcase && (
          <div className="lg:col-span-7 p-6 sm:p-7 rounded-3xl glass-panel border border-border/80 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-brand-accent">
                  <Sparkles className="w-3.5 h-3.5" />
                  No Sign-Up Required · Instant Browser Play
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-text-primary leading-tight">
                  Try an Instant Interactive Demo
                </h2>
                <p className="text-xs text-text-secondary">
                  Test Yalcit solo right now with timers, streaks, and answer explanations — or host any quiz live with your class.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-brand-success/15 border border-brand-success/30 text-brand-success text-[10px] font-extrabold uppercase tracking-wider flex-shrink-0">
                8 Free Quizzes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {STARTER_QUIZZES.slice(0, 4).map((quiz) => (
                <div
                  key={quiz.slug}
                  className="p-4 rounded-2xl bg-white/5 border border-border/70 hover:border-brand-primary/45 flex flex-col justify-between gap-3 transition-all duration-200"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                      <span className="px-2 py-0.5 rounded-full bg-brand-primary/15 text-brand-primary-light truncate">
                        {quiz.category}
                      </span>
                      <span className="text-text-secondary flex-shrink-0">{quiz.questions.length} Qs</span>
                    </div>
                    <h3 className="text-sm font-black text-text-primary leading-snug">
                      {quiz.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-border/40">
                    <Link
                      to={`/practice/${quiz.slug}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-xs font-bold hover:scale-[1.02] transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Try Demo</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleHostStarterQuiz(quiz.slug)}
                      className="py-2 px-3 rounded-xl bg-white/5 border border-border hover:bg-white/10 text-xs font-bold text-text-primary transition-all cursor-pointer"
                      title="Host this quiz live for your students"
                    >
                      Host
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={scrollToDemos}
              className="w-full py-2.5 px-4 rounded-xl bg-brand-primary/10 hover:bg-brand-primary/20 border border-brand-primary/25 text-xs font-bold text-brand-primary-light transition-all cursor-pointer"
            >
              View all 8 starter quizzes (filter by subject) ↓
            </button>
          </div>
        )}
      </div>

      {/* Landing Showcase (Shown on / only so QR join links remain ultra-focused) */}
      {showLandingShowcase && (
        <section className="relative z-10 w-full max-w-6xl mx-auto mt-8 space-y-8">
          {/* Compact Feature Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl glass-panel border border-border/70 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-primary/15 text-brand-primary-light flex-shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-text-primary">No Student Accounts</div>
                <div className="text-[11px] text-text-secondary">Join in 3 seconds via QR or PIN</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl glass-panel border border-border/70 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-accent/15 text-brand-accent flex-shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-text-primary">Live Charts & Word Cloud</div>
                <div className="text-[11px] text-text-secondary">MCQ bars & anonymized replies</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl glass-panel border border-border/70 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-success/15 text-brand-success flex-shrink-0">
                <FileCode2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-text-primary">JSON & YAML Import</div>
                <div className="text-[11px] text-text-secondary">AI-friendly templates & CSV export</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl glass-panel border border-border/70 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 flex-shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-text-primary">100% Free & Open Source</div>
                <div className="text-[11px] text-text-secondary">Server-graded, self-hostable</div>
              </div>
            </div>
          </div>

          {/* Curated Starter Quizzes & Solo Demo Grid */}
          <div id="starter-demos" className="space-y-5 scroll-mt-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-accent">
                  Ready-to-Play Library · 80 Questions
                </span>
                <h2 className="text-2xl font-black text-text-primary">
                  Try an Instant Interactive Quiz Demo
                </h2>
                <p className="text-xs text-text-secondary">
                  Play any curated starter quiz solo right now, or host it live with your students for free.
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {starterCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-brand-primary text-white border-brand-primary shadow'
                        : 'bg-white/5 border-border text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleStarterQuizzes.map((quiz) => (
                <div
                  key={quiz.slug}
                  className="p-5 rounded-3xl glass-panel border border-border/80 hover:border-brand-primary/40 flex flex-col justify-between gap-4 transition-all duration-200"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                      <span className="px-2 py-0.5 rounded-full bg-brand-primary/15 text-brand-primary-light truncate">
                        {quiz.category}
                      </span>
                      <span className="text-text-secondary flex-shrink-0">
                        {quiz.questions.length} Qs
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-text-primary leading-snug">
                      {quiz.title}
                    </h3>
                    <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">
                      {quiz.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-border/40">
                    <Link
                      to={`/practice/${quiz.slug}`}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-xs font-bold hover:scale-[1.02] transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Try Demo</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleHostStarterQuiz(quiz.slug)}
                      className="py-2 px-3 rounded-xl bg-white/5 border border-border hover:bg-white/10 text-xs font-bold text-text-primary transition-all cursor-pointer"
                      title="Host this quiz live for your students"
                    >
                      Host
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Minimal Open Source Footer */}
          <footer className="pt-6 pb-4 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-secondary">
            <span>
              YALCIT — Free & Open-Source Classroom Quiz Platform
            </span>
            <div className="flex items-center flex-wrap justify-center gap-4">
              <a
                href="https://github.com/tigran-a/yalcit/issues/new/choose"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 font-semibold text-brand-primary-light hover:underline transition-colors"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Send Feedback</span>
              </a>
              <span className="text-border">·</span>
              <a
                href="https://github.com/tigran-a/yalcit"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 font-semibold hover:text-brand-primary-light transition-colors"
              >
                <span>GitHub Repository</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-border">·</span>
              <span className="font-mono text-[11px]">quiz.practicenow.eu</span>
            </div>
          </footer>
        </section>
      )}
    </div>
  )
}
