# Review Dashboard — Luma & Bean

An original rebuild of a reviews-management dashboard for **Luma & Bean**, a
fictional café chain, written from scratch in React 19 + TypeScript + Vite +
Tailwind CSS v4. All code, copy, and demo content in this project is original.

## Honest note on the source

This dashboard was inspired by a Code & Chill Facebook reel titled
**"Review Dashboard Animation 4.43"** (77k views). Only the title was visible:
Facebook's login wall blocked watching the video itself, so this is **not** a
frame-by-frame copy. It is a faithful interpretation of the dashboard type —
a reviews dashboard whose headline rating is 4.43 — built in a clean modern
house style, with its own brand, owner, data, and layout.

## What it does

- **Header** — "Good morning, Maya", today's date, the three café branches,
  a notification bell with a live count of reviews still waiting for a reply,
  and an EN / عربي language toggle (saved in `localStorage` under
  `review-dash-lang`; switches the whole UI to Arabic with RTL layout).
- **Live stats row** — every number is computed from the data, not hard-coded:
  - Average rating **4.43 / 5** (weighted from the star distribution over 186 reviews)
  - **186** total reviews
  - **80% answered** (149 of 186), with a progress bar
  - Average first reply time **2h 41m**
- **Star distribution** — bars for 5★–1★ with counts and percentages. Clicking
  a row filters the review list to that rating.
- **Rating trend** — a data-driven SVG line chart of the average weekly rating
  over the last 8 weeks, with the latest week and the change vs the first week.
- **Review sources** — Google 82, TripAdvisor 41, Yelp 34, Facebook 29.
  Clicking a source filters the list.
- **Needs-a-reply queue** — unanswered reviews are listed first, each with an
  amber "Needs a reply" badge; a status filter shows only that queue.
- **Review cards** — reviewer name, avatar initials, source badge, star rating,
  date, and review text (12 realistic demo reviews).
- **Replying** — each unanswered review has a reply textarea and a "Send reply"
  button. Sending marks it answered, shows the reply under the review, and
  updates **all** stats live (answered %, needs-reply count, average reply
  time). Replies persist in `localStorage` (`review-dash-replies`), so they
  survive a reload.
- **Filters** — by star rating, by source, by status (All / Needs reply /
  Answered), plus a search box over reviewer name + review text. All filters
  combine, with a clear-all action and an empty state.

## Demo data

All reviews, replies, and statistics are **sample/demo content** for a
fictional café chain ("Luma & Bean"). The footer labels the page as demo data,
and replies are stored only in the visitor's own browser — nothing is sent
anywhere.

## Run it

```bash
npm run build   # tsc + vite build -> dist/
npm run dev     # local dev server
npm run preview # serve the production build
```

## Tech

- React 19, TypeScript (strict), Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Hand-rolled JSON i18n (`src/i18n.ts`, `locales/en/common.json`,
  `locales/ar/common.json`) — no i18n library
