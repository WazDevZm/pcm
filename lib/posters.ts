/** Posters made by scripts/brand/posters.mjs. Run `npm run posters` after changing one there. */
export interface Poster {
  slug: string
  title: string
  caption: string
  image: string
}

export const POSTERS: Poster[] = [
  { slug: 'welcome', title: 'Welcome to PCM', caption: 'Worship, Bible study, fellowship and service at the Copperbelt University.', image: '/posters/welcome.jpg' },
  { slug: 'sabbath-worship', title: 'Sabbath worship', caption: 'Every Saturday at 10:00 AM. All students welcome.', image: '/posters/sabbath-worship.jpg' },
  { slug: 'bible-study', title: 'Midweek Bible study', caption: 'Wednesdays, 7:00 PM, Ministry Center – Room A.', image: '/posters/bible-study.jpg' },
  { slug: 'witnessing', title: 'Friday outreach', caption: 'Go out with the Witnessing Band. Fridays, 6:00 PM.', image: '/posters/witnessing.jpg' },
  { slug: 'need-prayer', title: 'Need prayer?', caption: 'Send a prayer request on our website, with your name or without it.', image: '/posters/need-prayer.jpg' },
]
