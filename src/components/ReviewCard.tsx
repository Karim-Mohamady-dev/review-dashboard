import { useState } from 'react'
import { CheckCircle, PaperPlaneTilt, WarningCircle } from '@phosphor-icons/react'
import type { Lang } from '../i18n'
import type { Review } from '../data/reviews'
import { Stars } from './Stars'

const SOURCE_STYLE: Record<Review['source'], string> = {
  google: 'bg-sky-100 text-sky-800 ring-sky-200',
  tripadvisor: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  yelp: 'bg-rose-100 text-rose-800 ring-rose-200',
  facebook: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
}

export function formatMinutes(minutes: number, t: (path: string) => string): string {
  if (minutes < 60) return `${minutes} ${t('stats.min')}`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h} ${t('stats.hours')}` : `${h}${t('stats.h')} ${m}${t('stats.m')}`
}

export function ReviewCard({
  review,
  lang,
  t,
  onSendReply,
}: {
  review: Review
  lang: Lang
  t: (path: string) => string
  onSendReply: (id: string, text: string) => void
}) {
  const [draft, setDraft] = useState('')
  const [sent, setSent] = useState(false)

  const date = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${review.date}T12:00:00`))

  const initials = review.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')

  const send = () => {
    const text = draft.trim()
    if (!text) return
    onSendReply(review.id, text)
    setDraft('')
    setSent(true)
  }

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-600/10 text-sm font-bold text-amber-700">
            {initials}
          </span>
          <div>
            <p className="text-sm font-bold text-stone-900">{review.name}</p>
            <p className="mt-0.5 text-xs text-stone-500">
              {date} · {t('review.via')} {review.source === 'tripadvisor' ? 'TripAdvisor' : review.source[0].toUpperCase() + review.source.slice(1)}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${SOURCE_STYLE[review.source]}`}
        >
          {review.source === 'tripadvisor'
            ? 'TripAdvisor'
            : review.source[0].toUpperCase() + review.source.slice(1)}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Stars rating={review.rating} size={16} />
        <span className="text-sm font-bold text-stone-900">{review.rating}.0</span>
        {review.reply ? (
          <span className="ms-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <CheckCircle size={13} weight="fill" />
            {t('review.answered')}
          </span>
        ) : (
          <span className="ms-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-inset ring-amber-200">
            <WarningCircle size={13} weight="fill" />
            {t('review.needsReply')}
          </span>
        )}
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-stone-700">{review.text}</p>

      {review.reply ? (
        <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            {t('review.replyFrom')} ·{' '}
            {review.replyMinutes !== undefined
              ? `${t('review.repliedIn')} ${formatMinutes(review.replyMinutes, t)}`
              : t('review.justNow')}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-700">{review.reply}</p>
        </div>
      ) : (
        <div className="mt-4">
          <label htmlFor={`reply-${review.id}`} className="sr-only">
            {t('review.replyPlaceholder')}
          </label>
          <textarea
            id={`reply-${review.id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            placeholder={t('review.replyPlaceholder')}
            className="w-full resize-y rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-xs text-stone-500">
              {sent ? t('review.sent') : t('review.replyHint')}
            </p>
            <button
              type="button"
              onClick={send}
              disabled={draft.trim() === ''}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <PaperPlaneTilt size={15} weight="fill" />
              {t('review.sendReply')}
            </button>
          </div>
        </div>
      )}
    </article>
  )
}
