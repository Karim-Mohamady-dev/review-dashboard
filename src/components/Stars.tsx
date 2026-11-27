import { Star } from '@phosphor-icons/react'

export function Stars({ rating, size = 15 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          weight="fill"
          className={n <= rating ? 'text-amber-500' : 'text-stone-300'}
        />
      ))}
    </span>
  )
}
