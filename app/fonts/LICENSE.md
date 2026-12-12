# Fonts

Self-hosted so builds don't depend on fetching Google Fonts (that fetch failed
intermittently on Vercel builds in Dec 2026).

- `newsreader-latin-opsz.woff2`: Newsreader variable (optical size + weight), Latin subset.
  Display face for headings. Copyright 2020 The Newsreader Project Authors. SIL Open Font License 1.1.
- `plex-sans-latin-wght.woff2`: IBM Plex Sans variable (weights 100–700), Latin subset.
  Body and UI face. Copyright IBM Corp. SIL Open Font License 1.1.
- `plex-mono-latin-{400,500,600}.woff2`: IBM Plex Mono, Latin subset. Timers, scores and numbers.
  Copyright IBM Corp. SIL Open Font License 1.1.

Source: npm `@fontsource-variable/newsreader`, `@fontsource-variable/ibm-plex-sans`, `@fontsource/ibm-plex-mono` (5.x).
