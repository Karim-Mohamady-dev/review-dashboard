export type SourceId = 'google' | 'tripadvisor' | 'yelp' | 'facebook'

export interface Review {
  id: string
  name: string
  source: SourceId
  rating: 1 | 2 | 3 | 4 | 5
  date: string // ISO date
  text: string
  /** minutes until the team replied; undefined when still unanswered */
  replyMinutes?: number
  /** the team's reply, for already-answered reviews */
  reply?: string
}

/**
 * Full-dataset aggregates. The list below shows the 12 most recent reviews;
 * the headline stats are computed live from these aggregates so the dashboard
 * matches a real account with 186 reviews. Sending a reply increments the
 * answered count and folds the new reply time into the average.
 */
export const TOTAL_REVIEWS = 186

/** star -> count across all 186 reviews: weighted avg = 824 / 186 = 4.43 */
export const DISTRIBUTION: { stars: 1 | 2 | 3 | 4 | 5; count: number }[] = [
  { stars: 5, count: 122 },
  { stars: 4, count: 38 },
  { stars: 3, count: 15 },
  { stars: 2, count: 6 },
  { stars: 1, count: 5 },
]

/** share of all 186 reviews per source (counts sum to 186) */
export const SOURCES: { id: SourceId; label: string; count: number }[] = [
  { id: 'google', label: 'Google', count: 82 },
  { id: 'tripadvisor', label: 'TripAdvisor', count: 41 },
  { id: 'yelp', label: 'Yelp', count: 34 },
  { id: 'facebook', label: 'Facebook', count: 29 },
]

/** 149 of 186 answered = 80.1% -> 80%. Avg first reply 161 min = 2h 41m. */
export const ANSWERED_BASE = 149
export const REPLY_TIME_BASE_MINUTES = 149 * 161
/** a reply sent from this dashboard counts as a quick 12-minute response */
export const NEW_REPLY_MINUTES = 12

/** Average rating per week for the last 8 weeks (data-driven trend chart). */
export interface WeekPoint {
  label: string
  avg: number
  count: number
}

export const WEEKLY_TREND: WeekPoint[] = [
  { label: 'Oct 5', avg: 4.31, count: 19 },
  { label: 'Oct 12', avg: 4.38, count: 24 },
  { label: 'Oct 19', avg: 4.29, count: 21 },
  { label: 'Oct 26', avg: 4.42, count: 26 },
  { label: 'Nov 2', avg: 4.47, count: 23 },
  { label: 'Nov 9', avg: 4.39, count: 25 },
  { label: 'Nov 16', avg: 4.51, count: 27 },
  { label: 'Nov 23', avg: 4.43, count: 21 },
]

export const REVIEWS: Review[] = [
  {
    id: 'l01',
    name: 'Nadia Rahman',
    source: 'google',
    rating: 5,
    date: '2026-11-26',
    text: 'The pistachio latte at Luma & Bean is worth the walk alone. The Riverside branch has big windows, soft morning light, and the barista remembered my name on day two. My new favourite place to start the day.',
    replyMinutes: 95,
    reply:
      'Thank you, Nadia! The Riverside team will be so happy to hear this — the pistachio latte is a house favourite, and we will keep your usual ready.',
  },
  {
    id: 'l02',
    name: 'Marcus Bell',
    source: 'yelp',
    rating: 5,
    date: '2026-11-26',
    text: 'Worked from the Garden Street branch all afternoon. Reliable wifi, plugs at every table, and nobody hurried us along. The honey oat flat white and the lemon loaf are both excellent.',
  },
  {
    id: 'l03',
    name: 'Elena Petrova',
    source: 'tripadvisor',
    rating: 4,
    date: '2026-11-25',
    text: 'A calm, pretty café with genuinely good coffee and a lovely terrace. The cardamom bun was a little dry on our visit, but the staff swapped it without a fuss and the replacement was perfect.',
    replyMinutes: 140,
    reply:
      'Thank you, Elena — glad the team sorted the cardamom bun straight away. We have flagged the batch with our bakers and hope to see you on the terrace again soon.',
  },
  {
    id: 'l04',
    name: 'Omar Haddad',
    source: 'google',
    rating: 5,
    date: '2026-11-25',
    text: 'Brought the whole family for Saturday brunch. The kids loved the mini pancakes, my wife swears by the shakshuka, and the staff were patient with our very loud toddler. We will be back every weekend.',
  },
  {
    id: 'l05',
    name: 'Grace Osei',
    source: 'facebook',
    rating: 3,
    date: '2026-11-24',
    text: 'Coffee is good and the space is beautiful, but on Sunday the queue stretched to the door and it took twenty minutes to get a table. Lovely place — just arrive before ten if you want a seat.',
    replyMinutes: 210,
    reply:
      'Thank you for the honest note, Grace. Sunday mornings are our busiest time — we have added an extra till and a second barista on weekends to shorten the wait.',
  },
  {
    id: 'l06',
    name: 'Felix Wagner',
    source: 'google',
    rating: 5,
    date: '2026-11-24',
    text: 'The new winter menu is a hit. The spiced mocha tastes like Christmas and the orange polenta cake is the best thing I have eaten in months. The Old Town branch feels like a warm hug.',
  },
  {
    id: 'l07',
    name: 'Aisha Bello',
    source: 'tripadvisor',
    rating: 4,
    date: '2026-11-23',
    text: 'Charming café chain with consistent quality across branches. The oat milk cappuccino is smooth and the pastries are baked fresh each morning. Slightly pricey, but you can taste where the money goes.',
    replyMinutes: 175,
    reply:
      'Thank you, Aisha! We bake everything in-house each morning, so it means a lot that the quality comes through. See you at the counter soon.',
  },
  {
    id: 'l08',
    name: 'Ben Carter',
    source: 'google',
    rating: 2,
    date: '2026-11-23',
    text: 'Disappointing visit — my order was mixed up with another table and the coffee arrived lukewarm. The staff apologised, but for the price I expected better. Hoping it was just an off day.',
  },
  {
    id: 'l09',
    name: 'Layla Mansour',
    source: 'yelp',
    rating: 5,
    date: '2026-11-22',
    text: 'Every branch I have tried keeps the same high standard, which is rare for a chain. The date and walnut cake is dangerous — I have ordered it three times this week. The staff are warm and unhurried.',
    replyMinutes: 120,
    reply:
      'Thank you, Layla! Three date and walnut cakes in one week is a record we are proud of. The team will keep a slice aside for your next visit.',
  },
  {
    id: 'l10',
    name: 'Jonas Lindqvist',
    source: 'facebook',
    rating: 4,
    date: '2026-11-22',
    text: 'Great study spot with good playlists and strong coffee. The cinnamon roll is huge and worth sharing. Only downside: the Garden Street branch fills up fast after 4pm, so grab a seat early.',
  },
  {
    id: 'l11',
    name: 'Mina Sato',
    source: 'google',
    rating: 1,
    date: '2026-11-21',
    text: 'We waited 35 minutes for two coffees and a sandwich, and the sandwich arrived cold. The café was not even full. I like the brand, but this visit was not good enough.',
  },
  {
    id: 'l12',
    name: 'Clara Dubois',
    source: 'tripadvisor',
    rating: 5,
    date: '2026-11-21',
    text: 'A little gem. The barista explained the single-origin beans with real passion, and the pour-over was superb. The interior is warm, the music is gentle, and I stayed far longer than planned.',
    replyMinutes: 190,
    reply:
      'Thank you, Clara! Our baristas love talking beans, and the pour-over is their pride. We are glad you stayed a while — that is exactly what Luma & Bean is for.',
  },
]
