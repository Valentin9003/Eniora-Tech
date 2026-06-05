# ENIORA — Enterprise Software Engineering

A premium, **light (white / gold / black)**, interactive single-page marketing
site for the software engineering company **ENIORA**, built with
**React + TypeScript + Vite**.

The design is dependency-light on purpose: animations use the Canvas API,
`IntersectionObserver` and pure CSS — no animation libraries, no fragile hacks.
All component styling is scoped with **CSS Modules** (no deep selectors), with a
small global design-system layer of tokens and utilities.

## Tech

- **React 18** + **TypeScript**
- **Vite 6** (dev server + build)
- **CSS Modules** + CSS custom properties (design tokens — re-theme in one place)
- Bilingual: **Български (default)** + English, with a language toggle that
  persists to `localStorage`
- Canvas particle field, scroll-reveal hook, cursor-following spotlight cards,
  scroll-progress bar, count-up numbers, active-section nav highlighting

## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
```

Other scripts:

```bash
npm run build    # type-check (tsc) + production build to /dist
npm run preview  # preview the production build locally
```

## Project structure

```
src/
  App.tsx                 # page composition
  main.tsx                # React entry (wraps app in I18nProvider)
  styles/global.css       # design tokens, base styles, utilities
  i18n/
    translations.ts       # all copy in bg + en (typed)
    I18nContext.tsx       # language provider + useI18n() hook
  hooks/
    useReveal.ts          # IntersectionObserver scroll-reveal hook
    useActiveSection.ts   # highlights the section currently in view
  components/
    Navbar.tsx            # fixed nav, logo, language toggle, active link
    Hero.tsx              # headline, CTAs, particle bg, floating logo mark
    ParticleField.tsx     # canvas constellation background (gold)
    ScrollProgress.tsx    # top reading-progress bar
    CountUp.tsx           # number that animates into view
    LanguageToggle.tsx    # BG / EN switch
    Logo.tsx              # ENIORA logo (mark / wordmark / full crops)
    Services.tsx          # 6 service cards
    WhyEniora.tsx         # 6 value props
    Technologies.tsx      # stack grid + marquee
    Process.tsx           # 7-step timeline
    Showcase.tsx          # capabilities (bento grid)
    Contact.tsx           # validated contact form
    Footer.tsx            # footer + links
    Reveal.tsx            # scroll-reveal wrapper
    SpotlightCard.tsx     # interactive hover/glow card
    icons.tsx             # stroke icon set
```

## Languages

Default language is **Bulgarian**. Toggle to English from the navbar; the choice
is saved to `localStorage` and `<html lang>` is updated automatically. All copy
lives in [`src/i18n/translations.ts`](src/i18n/translations.ts).

## Sections

Hero · Services · Why ENIORA · Technologies · Process · Capabilities · Contact

## Notes

- The contact form is **client-side only**. To make it live, replace the
  `handleSubmit` body in [`src/components/Contact.tsx`](src/components/Contact.tsx)
  with a `POST` to your API or email service.
- Brand colors and spacing live as CSS variables in
  [`src/styles/global.css`](src/styles/global.css) — change them in one place to
  re-theme the whole site.
- Everything respects `prefers-reduced-motion`.
