# Zachary Long Personal Website

This repository contains the source code for my personal website: [zacharylong.com](https://zacharylong.com).

The site is a personal and professional hub for my work across analytics, higher education, storytelling, books, films, and media projects. It combines a professional portfolio with a more personal archive of what I am reading, watching, writing, and thinking about.

## About the Site

The website is built around a few connected sections:

* **Home** — a landing page introducing my work, current interests, and latest updates.
* **Work** — professional background, analytics projects, dashboards, institutional research, and technical business analysis.
* **Books** — reading life, reviews, science fiction, fantasy, and long-form book-related projects.
* **Films** — film diary, reviews, and reflections.
* **Transmissions** — podcast episodes, YouTube videos, and other media updates.
* **About / Resume / Now** — background, current focus, and professional profile.

The goal of the site is to bring together the professional and personal sides of my work: data, systems thinking, storytelling, and worldbuilding.

## Tech Stack

This site is built with:

* [Astro](https://astro.build/)
* TypeScript
* CSS
* GitHub Pages
* RSS-powered integrations for recent books, films, and media updates

## Local Development

To run the site locally:

```bash
npm ci
npm run dev
```

Astro will start a local development server and show the local URL in the terminal.

The homepage opens in Analyst view. Choose Storyteller for the fantasy artwork, videos and interactive bookshelf. Share a direct link with `/?view=storyteller`. Both views use the same projects and interior pages.

## Updating the portfolio

* Edit the featured case studies in `src/data/projects.ts`. The homepage, Work page and project routes use this list.
* Keep `src/data/snapshots.ts` fictional. Its sample headcounts drive the chart and daily table. The public site has no connection to campus systems.
* Change the featured podcast and BookTube videos in `src/data/videos.ts`. The Watch & Listen page uses these selections when YouTube feeds are unavailable.
* Edit the six book notes in `src/components/Bookshelf.astro`. The shelf opens directly at `/?view=storyteller#shelf`.

## Build

To generate a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Project Structure

```text
.
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable Astro components
│   ├── config/          # Theme and site configuration
│   ├── data/            # Resume and structured site data
│   ├── layouts/         # Page layouts
│   ├── pages/           # Site pages and routes
│   ├── styles/          # Global and theme styles
│   └── utils/           # RSS and data helpers
├── astro.config.mjs     # Astro configuration
├── package.json         # Project scripts and dependencies
└── README.md
```

## Deployment

The GitHub Pages workflow in `.github/workflows/deploy.yml` builds and publishes `dist/` on pushes to `master`, daily at 13:00 UTC and on manual runs. The daily build refreshes external feeds. Keep the domain in `public/CNAME` and the site URL in `astro.config.mjs` aligned with the production address.

```text
https://zacharylong.com
```

## Notes

This repository originally began from an academic website template, but it has since been rebuilt into a custom Astro personal website. The README has been updated to reflect the current purpose, structure, and development workflow of the project.
