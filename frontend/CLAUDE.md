@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev    # dev server at http://localhost:3000
npm run build  # production build
npm run lint   # ESLint
npm start      # serve production build
```

## Architecture

- **Framework**: Next.js 16 (App Router), React 19, TypeScript 5 strict mode
- **Styling**: Tailwind CSS 4 — CSS custom properties for dark/light theming in `app/globals.css`
- **Path alias**: `@/*` → repo root (e.g., `import Foo from '@/components/Foo'`)
- **Entry points**: `app/layout.tsx` (root layout) → `app/page.tsx` (home page)

No backend or API routes exist yet — early-stage scaffold.
