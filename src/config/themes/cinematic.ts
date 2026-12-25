import type { ThemeConfig } from './types';

export const config: ThemeConfig = {
  name: 'cinematic',

  meta: {
    description:
      'Explore Zachary Long’s work in higher education analytics, Power BI and AI-assisted automation, along with his podcast, BookTube reviews and photography.',
    themeColor: '#100e0c',
  },

  nav: {
    backLinkText: 'Home',
  },

  landing: {
    heroSprites: [],
    siteTitle: 'Zachary Long',
    subtitle: 'Data analytics · Applied AI',
    introHtml: '',
  },

  pages: {
    resume: {
      location: 'Resume',
      title: 'Resume',
      headerSub: 'Data Analyst &amp; Programmer &bull; Long Island, NY',
    },
    library: {
      location: 'The Stacks',
      title: 'Books',
      headerSub: 'Epic fantasy, science fiction, and the worlds worth returning to.',
    },
    theater: {
      location: 'The Screening Room',
      title: 'Films',
      headerSub: 'Hong Kong cinema, science fiction, and my Letterboxd diary.',
    },
    creations: {
      location: 'Transmissions',
      title: 'Watch & Listen',
      headerSub: 'Conversations about data, AI, books, and the stories that shape how we see the world.',
      pageHeading: 'Transmissions',
    },
    books: {
      location: 'The Stacks',
      title: 'Books',
      headerSub: 'Epic fantasy, science fiction, and the worlds worth returning to.',
    },
    films: {
      location: 'The Screening Room',
      title: 'Films',
      headerSub: 'Hong Kong cinema, science fiction, and my Letterboxd diary.',
    },
    videos: {
      location: 'Transmissions',
      title: 'Watch & Listen',
      headerSub: 'Conversations about data, AI, books, and the stories that shape how we see the world.',
      pageHeading: 'Transmissions',
    },
    work: {
      location: 'The Workshop',
      title: 'Work',
      headerSub: 'Building clarity with data in higher education.',
    },
    transmissions: {
      location: 'Transmissions',
      title: 'Watch & Listen',
      headerSub: 'Conversations about data, AI, books, and the stories that shape how we see the world.',
      pageHeading: 'Transmissions',
    },
    about: {
      location: 'About',
      title: 'About',
      headerSub: 'Systems thinker, storyteller, lifelong learner.',
    },
    now: {
      location: 'Now',
      title: 'Now',
      headerSub: 'What I\u2019m reading, watching, and making right now.',
    },
    notFound: {
      title: '404 \u2014 Lost in the Archive',
      heading: '404',
      subtitle: 'Page Not Found',
      flavorHtml:
        '&ldquo;The mystery of life isn\u2019t a problem to solve, but a reality to experience.&rdquo;',
      explanationHtml:
        'The page you\u2019re looking for doesn\u2019t exist. It may have been moved or removed.',
      navLinks: [
        { href: '/', label: 'Return Home' },
        { href: '/work', label: 'The Workshop' },
        { href: '/books', label: 'The Stacks' },
        { href: '/films', label: 'The Screening Room' },
      ],
    },
  },

  menu: [
    { href: '/', sprite: '', label: 'Home', sub: '' },
    { href: '/work', sprite: '', label: 'Work', sub: '' },
    { href: '/books', sprite: '', label: 'Books', sub: '' },
    { href: '/films', sprite: '', label: 'Films', sub: '' },
    { href: '/transmissions', sprite: '', label: 'Transmissions', sub: '' },
    { href: '/about', sprite: '', label: 'About', sub: '' },
    { href: '/now', sprite: '', label: 'Now', sub: '' },
  ],

  socialItems: {
    title: 'Connect',
    items: [
      { href: 'https://www.linkedin.com/in/zaclong/', icon: '', label: 'LinkedIn' },
      { href: 'https://github.com/zacharylong', icon: '', label: 'GitHub' },
      { href: 'https://www.goodreads.com/zacharylong', icon: '', label: 'Goodreads' },
      { href: 'https://letterboxd.com/zarrsadus/diary/', icon: '', label: 'Letterboxd' },
      { href: 'https://www.youtube.com/@EverydayDataWithPnZ', icon: '', label: 'Podcast' },
      { href: 'https://www.strava.com/athletes/59082456', icon: '', label: 'Strava' },
    ],
  },

  prompt: '',

  footer: {
    copyright: '2026 Zachary Long',
    easterEggTitle: 'Once a pixel adventurer, always a pixel adventurer.',
  },
};
