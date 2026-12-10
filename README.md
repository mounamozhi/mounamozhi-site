# மௌனமொழி · mounamozhi.in

The new Mounamozhi portal. Question-first, dialogue-led, Tamil by default with Hindi, Indian English and romanised Tamil one tap away. Night mode by default.

## What it's made of

| Part | Tool | Cost |
|---|---|---|
| Site | [Astro](https://astro.build), builds plain HTML pages | free |
| Editing | [Pages CMS](https://pagescms.org), forms on top of this GitHub repo (config in `.pages.yml`) | free |
| Hosting | Cloudflare (static site) | free tier |
| Reader replies | Small Cloudflare Worker + D1 database (`server/`) | free tier |
| Domain | mounamozhi.in, stays where it is until we decide | existing |

No user accounts, no database for the pages themselves, nothing to patch every month.

## Where things live

- `src/content/questions/` the weekly questions. **The question is the core object**; everything else points to one.
- `src/content/poems/` one file per poem, lines in ta / hi / en / rom. Missing languages show "coming soon", never hidden.
- `src/content/classics/` classical verses with source. Never read by AI.
- `src/content/songs/`, `books/`, `answers/` (only picked reader answers), `collective/`, `thinai/`.
- `src/data/i18n.ts` every interface word in four modes. Tamil and Hindi lines are drafts for a native writer to polish.
- `src/data/shortlinks.json` short links like `/k40`.
- `public/audio/` reviewed audio files (see `scripts/audio-queue.mjs`).

Anything with `sample: true` is a placeholder and shows a small "sample" tag.

## Running it on a computer (only for whoever helps with code)

```
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Publishing a new question (target: under 30 minutes)

1. Open Pages CMS, choose this repo.
2. Questions → New. Fill Tamil (others if ready), pick the thinai, tick "Show on home page", untick it on last week's.
3. Poems → New, pick that question under "Question it answers".
4. Save. The site rebuilds itself in about a minute.

## Still to decide before launch

- Hosting account and whether the domain moves (ask before touching DNS).
- Which TTS voice (test Sarvam Bulbul vs ElevenLabs on five poems).
- Newsletter tool, and a DPDP Act check before collecting any email.
- Tamil spellings of three book titles; real covers.
