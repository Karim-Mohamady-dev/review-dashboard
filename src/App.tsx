import { useEffect, useMemo, useState } from 'react'
import {
  Bell,
  ChartLineUp,
  Clock,
  Coffee,
  GlobeHemisphereWest,
  MagnifyingGlass,
  Star,
  Storefront,
  Tray,
  XCircle,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  ANSWERED_BASE,
  DISTRIBUTION,
  NEW_REPLY_MINUTES,
  REPLY_TIME_BASE_MINUTES,
  REVIEWS,
  SOURCES,
  TOTAL_REVIEWS,
  WEEKLY_TREND,
  type SourceId,
} from './data/reviews'
import { Stars } from './components/Stars'
import { formatMinutes, ReviewCard } from './components/ReviewCard'
import { TrendChart } from './components/TrendChart'

const REPLIES_KEY = 'review-dash-replies'
const LANG_KEY = 'review-dash-lang'

function loadReplies(): Record<string, string> {
  try {
    const raw = localStorage.getItem(REPLIES_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

type StatusFilter = 'all' | 'needs' | 'answered'

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [replies, setReplies] = useState<Record<string, string>>(loadReplies)
  const [starFilter, setStarFilter] = useState(0)
  const [sourceFilter, setSourceFilter] = useState<'all' | SourceId>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [activeNav, setActiveNav] = useState('dashboard')
  const [bellNote, setBellNote] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  // Resolve stored replies onto the demo reviews (replies persist in localStorage)
  const resolved = useMemo(
    () =>
      REVIEWS.map((r) => {
        const stored = replies[r.id]
        if (r.reply || !stored) return r
        return { ...r, reply: stored, replyMinutes: NEW_REPLY_MINUTES }
      }),
    [replies],
  )

  // Live stats — every number below is computed from data, not hard-coded
  const newRepliesCount = useMemo(
    () =>
      Object.keys(replies).filter((id) => {
        const original = REVIEWS.find((r) => r.id === id)
        return original && !original.reply
      }).length,
    [replies],
  )
  const answeredCount = ANSWERED_BASE + newRepliesCount
  const answeredPct = Math.round((answeredCount / TOTAL_REVIEWS) * 100)
  const needsReplyCount = TOTAL_REVIEWS - answeredCount
  const avgRating =
    DISTRIBUTION.reduce((sum, d) => sum + d.stars * d.count, 0) / TOTAL_REVIEWS
  const avgReplyMinutes = Math.round(
    (REPLY_TIME_BASE_MINUTES + newRepliesCount * NEW_REPLY_MINUTES) /
      (ANSWERED_BASE + newRepliesCount),
  )

  const sendReply = (id: string, text: string) => {
    setReplies((prev) => {
      const next = { ...prev, [id]: text }
      try {
        localStorage.setItem(REPLIES_KEY, JSON.stringify(next))
      } catch {
        // storage unavailable — reply still shows for this session
      }
      return next
    })
  }

  // Filters combine: star + source + status + search, unanswered first
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return resolved
      .filter((r) => (starFilter === 0 ? true : r.rating === starFilter))
      .filter((r) => (sourceFilter === 'all' ? true : r.source === sourceFilter))
      .filter((r) =>
        statusFilter === 'all'
          ? true
          : statusFilter === 'needs'
            ? !r.reply
            : Boolean(r.reply),
      )
      .filter((r) =>
        q === '' ? true : `${r.name} ${r.text}`.toLowerCase().includes(q),
      )
      .sort(
        (a, b) =>
          Number(Boolean(a.reply)) - Number(Boolean(b.reply)) ||
          b.date.localeCompare(a.date),
      )
  }, [resolved, starFilter, sourceFilter, statusFilter, query])

  const filtersActive =
    starFilter !== 0 || sourceFilter !== 'all' || statusFilter !== 'all' || query.trim() !== ''

  const clearFilters = () => {
    setStarFilter(0)
    setSourceFilter('all')
    setStatusFilter('all')
    setQuery('')
  }

  const today = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: ChartLineUp },
    { id: 'reviews', label: t('nav.reviews'), icon: Star },
    { id: 'inbox', label: t('nav.inbox'), icon: Tray },
    { id: 'branches', label: t('nav.branches'), icon: Storefront },
    { id: 'settings', label: t('nav.settings'), icon: Coffee },
  ]

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-xs font-semibold transition ${
      active
        ? 'bg-amber-600 text-white'
        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
    }`

  return (
    <div className="min-h-screen bg-amber-50/60 font-sans text-stone-900">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-600 text-white">
              <Coffee size={21} weight="fill" />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-none tracking-tight">{t('app.name')}</p>
              <p className="mt-1 text-[11px] font-medium text-stone-500">{t('app.tagline')}</p>
            </div>
          </div>

          <nav className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto sm:flex-1 sm:justify-center" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeNav === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                    active ? 'bg-amber-600 text-white' : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <Icon size={17} weight={active ? 'fill' : 'regular'} />
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="ms-auto flex items-center gap-2 sm:ms-0">
            <button
              type="button"
              onClick={() => setBellNote((v) => !v)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:text-stone-900"
              aria-label={t('header.notifications')}
            >
              <Bell size={19} />
              {needsReplyCount > 0 && (
                <span className="absolute right-2 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {needsReplyCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex h-10 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 text-sm font-semibold text-stone-700 transition hover:border-stone-400"
            >
              <GlobeHemisphereWest size={17} />
              {lang === 'en' ? 'عربي' : 'English'}
            </button>
            <span className="hidden items-center gap-2 rounded-full bg-stone-100 py-1.5 pe-3 ps-1.5 md:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-600/15 text-xs font-bold text-amber-700">
                M
              </span>
              <span className="text-sm font-bold text-stone-800">Maya</span>
            </span>
          </div>
        </div>
        {bellNote && (
          <div className="border-t border-stone-200 bg-amber-50 px-4 py-2.5 text-center text-sm font-medium text-amber-800 sm:px-6">
            {needsReplyCount} {t('header.bellNote')}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Page title */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              {t('header.greeting')}
            </h1>
            <p className="mt-1 text-sm text-stone-500">
              {today} · {t('header.subtitle')}
            </p>
          </div>
          <p className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-stone-600 ring-1 ring-stone-200">
            {t('header.branches')}
          </p>
        </div>

        {/* Stats row — all values computed live from the reviews data */}
        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Review statistics">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
              <Star size={14} weight="fill" className="text-amber-500" />
              {t('stats.avgRating')}
            </p>
            <p className="mt-3 flex items-end gap-2">
              <span className="text-4xl font-extrabold leading-none text-stone-900">
                {avgRating.toFixed(2)}
              </span>
              <span className="pb-0.5 text-sm text-stone-500">/ 5</span>
            </p>
            <div className="mt-2.5">
              <Stars rating={Math.round(avgRating)} size={16} />
            </div>
            <p className="mt-2 text-xs text-stone-500">{t('stats.avgRatingSub')}</p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
              <ChartLineUp size={14} className="text-emerald-600" />
              {t('stats.totalReviews')}
            </p>
            <p className="mt-3 text-4xl font-extrabold leading-none text-stone-900">
              {TOTAL_REVIEWS}
            </p>
            <p className="mt-2.5 text-xs text-stone-500">{t('stats.totalReviewsSub')}</p>
            <p className="mt-1 text-xs font-bold text-amber-700">
              {needsReplyCount} {t('stats.needsReply')}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
              <Tray size={14} className="text-emerald-600" />
              {t('stats.answered')}
            </p>
            <p className="mt-3 text-4xl font-extrabold leading-none text-stone-900">
              {answeredPct}%
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${answeredPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-stone-500">
              {answeredCount} {t('filters.of')} {TOTAL_REVIEWS} · {t('stats.answeredSub')}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
              <Clock size={14} className="text-amber-600" />
              {t('stats.replyTime')}
            </p>
            <p className="mt-3 text-4xl font-extrabold leading-none text-stone-900">
              {formatMinutes(avgReplyMinutes, t)}
            </p>
            <p className="mt-2.5 text-xs text-stone-500">{t('stats.replyTimeSub')}</p>
            <p className="mt-1 text-xs font-bold text-emerald-600">
              {t('stats.needsReplySub')}
            </p>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Left column: distribution + trend + sources */}
          <div className="space-y-6 lg:col-span-1">
            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-stone-900">{t('distribution.title')}</h2>
              <p className="mt-0.5 text-xs text-stone-500">{t('distribution.subtitle')}</p>
              <div className="mt-4 space-y-2">
                {DISTRIBUTION.map((d) => {
                  const pct = Math.round((d.count / TOTAL_REVIEWS) * 100)
                  const active = starFilter === d.stars
                  return (
                    <button
                      key={d.stars}
                      type="button"
                      onClick={() => setStarFilter(active ? 0 : d.stars)}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-start transition ${
                        active ? 'bg-amber-50 ring-2 ring-amber-500' : 'hover:bg-stone-50'
                      }`}
                    >
                      <span className="flex w-10 shrink-0 items-center gap-1 text-sm font-bold text-stone-900">
                        {d.stars}
                        <Star size={13} weight="fill" className="text-amber-500" />
                      </span>
                      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-stone-100">
                        <span
                          className="block h-full rounded-full bg-amber-500"
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                      <span className="w-16 shrink-0 text-end text-xs text-stone-500">
                        <span className="font-bold text-stone-800">{d.count}</span> · {pct}%
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-3 text-xs text-stone-500">
                {TOTAL_REVIEWS} {t('distribution.reviews')}
              </p>
            </section>

            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-stone-900">{t('trend.title')}</h2>
              <p className="mt-0.5 text-xs text-stone-500">{t('trend.subtitle')}</p>
              <div className="mt-4">
                <TrendChart data={WEEKLY_TREND} t={t} />
              </div>
            </section>

            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-stone-900">{t('sources.title')}</h2>
              <p className="mt-0.5 text-xs text-stone-500">{t('sources.subtitle')}</p>
              <div className="mt-4 space-y-2">
                {SOURCES.map((s) => {
                  const pct = Math.round((s.count / TOTAL_REVIEWS) * 100)
                  const active = sourceFilter === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSourceFilter(active ? 'all' : s.id)}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-start transition ${
                        active ? 'bg-emerald-50 ring-2 ring-emerald-500' : 'hover:bg-stone-50'
                      }`}
                    >
                      <span className="w-24 shrink-0 text-sm font-bold text-stone-900">
                        {s.label}
                      </span>
                      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-stone-100">
                        <span
                          className="block h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                      <span className="w-16 shrink-0 text-end text-xs text-stone-500">
                        <span className="font-bold text-stone-800">{s.count}</span> · {pct}%
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-3 text-xs text-stone-500">
                {TOTAL_REVIEWS} {t('sources.share')}
              </p>
            </section>
          </div>

          {/* Right column: filters + review list */}
          <div className="lg:col-span-2">
            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-stone-900">{t('filters.title')}</h2>
                <p className="text-xs text-stone-500">
                  {t('filters.showing')} {filtered.length} {t('filters.of')} {resolved.length}{' '}
                  {t('filters.reviewsCount')}
                </p>
              </div>

              <div className="relative mt-4">
                <MagnifyingGlass
                  size={17}
                  className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                />
                <label htmlFor="review-search" className="sr-only">
                  {t('filters.searchPlaceholder')}
                </label>
                <input
                  id="review-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('filters.searchPlaceholder')}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2.5 pe-4 ps-10 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={t('filters.rating')}>
                <span className="me-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                  {t('filters.rating')}
                </span>
                <button type="button" onClick={() => setStarFilter(0)} className={chip(starFilter === 0)}>
                  {t('filters.all')}
                </button>
                {[5, 4, 3, 2, 1].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStarFilter(starFilter === s ? 0 : s)}
                    className={chip(starFilter === s)}
                  >
                    {s} ★
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2" role="group" aria-label={t('filters.source')}>
                <span className="me-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                  {t('filters.source')}
                </span>
                <button
                  type="button"
                  onClick={() => setSourceFilter('all')}
                  className={chip(sourceFilter === 'all')}
                >
                  {t('filters.all')}
                </button>
                {SOURCES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSourceFilter(sourceFilter === s.id ? 'all' : s.id)}
                    className={chip(sourceFilter === s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={chip(statusFilter === 'all')}
                >
                  {t('filters.all')}
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('needs')}
                  className={chip(statusFilter === 'needs')}
                >
                  {t('filters.needsReply')}
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('answered')}
                  className={chip(statusFilter === 'answered')}
                >
                  {t('filters.answered')}
                </button>
                {filtersActive && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                  >
                    <XCircle size={15} />
                    {t('filters.clear')}
                  </button>
                )}
              </div>
            </section>

            <div className="mt-4 space-y-4">
              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center shadow-sm">
                  <p className="text-base font-bold text-stone-900">{t('empty.title')}</p>
                  <p className="mt-1 text-sm text-stone-500">{t('empty.body')}</p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 rounded-full bg-amber-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-700"
                  >
                    {t('empty.clear')}
                  </button>
                </div>
              ) : (
                filtered.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    lang={lang}
                    t={t}
                    onSendReply={sendReply}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <footer className="mt-10 border-t border-stone-200 pt-5 pb-2 text-center">
          <p className="text-xs text-stone-500">{t('footer.demo')}</p>
          <p className="mt-1 text-xs text-stone-400">{t('footer.madeWith')}</p>
        </footer>
      </main>
    </div>
  )
}
