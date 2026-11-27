import { useMemo } from 'react'
import type { WeekPoint } from '../data/reviews'

/** Simple data-driven SVG line chart: weekly average rating over 8 weeks. */
export function TrendChart({ data, t }: { data: WeekPoint[]; t: (path: string) => string }) {
  const W = 640
  const H = 220
  const PAD_X = 36
  const PAD_TOP = 18
  const PAD_BOTTOM = 30
  const MIN = 4.0
  const MAX = 5.0

  const points = useMemo(() => {
    const innerW = W - PAD_X * 2
    const innerH = H - PAD_TOP - PAD_BOTTOM
    return data.map((d, i) => ({
      x: PAD_X + (innerW * i) / (data.length - 1),
      y: PAD_TOP + innerH * (1 - (d.avg - MIN) / (MAX - MIN)),
      ...d,
    }))
  }, [data])

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const area = `${path} L${points[points.length - 1].x.toFixed(1)},${(H - PAD_BOTTOM).toFixed(1)} L${points[0].x.toFixed(1)},${(H - PAD_BOTTOM).toFixed(1)} Z`
  const latest = data[data.length - 1]
  const first = data[0]
  const delta = latest.avg - first.avg

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-bold text-stone-900">
          {t('trend.latest')}: <span className="text-amber-700">{latest.avg.toFixed(2)}</span>
        </p>
        <p className={`text-xs font-bold ${delta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
          {delta >= 0 ? '+' : ''}
          {delta.toFixed(2)} {t('trend.vsStart')}
        </p>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-3 w-full"
        role="img"
        aria-label={t('trend.chartLabel')}
      >
        {[4.0, 4.25, 4.5, 4.75, 5.0].map((v) => {
          const y = PAD_TOP + (H - PAD_TOP - PAD_BOTTOM) * (1 - (v - MIN) / (MAX - MIN))
          return (
            <g key={v}>
              <line x1={PAD_X} x2={W - PAD_X} y1={y} y2={y} stroke="#e7e5e4" strokeWidth="1" />
              <text x={PAD_X - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#a8a29e">
                {v.toFixed(2)}
              </text>
            </g>
          )
        })}
        <path d={area} fill="#f59e0b" fillOpacity="0.12" />
        <path d={path} fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#ffffff" stroke="#d97706" strokeWidth="2.5" />
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="11" fontWeight="700" fill="#44403c">
              {p.avg.toFixed(2)}
            </text>
            <text x={p.x} y={H - 10} textAnchor="middle" fontSize="11" fill="#78716c">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-xs text-stone-500">
        {t('trend.note')} · {data.reduce((s, d) => s + d.count, 0)} {t('trend.reviewsInPeriod')}
      </p>
    </div>
  )
}
