<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:architecture-rules -->

# Architecture & Data Layer

Feature-module layout. `app/` is routing-only; each module owns UI, stores, API, and queries. Shared infra lives in `lib/`.

## Folder layout

Feature code lives under `src/modules/{name}/`. Routes in `src/app/` only re-export module pages.

### Repository tree (current)

```
.agents/
└── skills/
    └── {name}/
        ├── SKILL.md          # read before related work
        └── rules/            # optional rule packs (Vercel skills)

.cursor/
└── mcp.json                  # MCP server config (shadcn)

src/
├── app/
│   ├── layout.tsx              # root layout — QueryProvider, fonts, globals
│   ├── page.tsx                # thin route → @/modules/home
│   └── globals.css
├── components/
│   ├── providers/
│   │   └── query-provider.tsx  # TanStack QueryClientProvider
│   └── ui/                     # shadcn primitives (add as needed)
├── hooks/                      # generic utility hooks only (add when needed)
├── lib/
│   ├── api/
│   │   ├── client.ts           # axios apiClient
│   │   └── list-query.ts       # ListQueryParams + pagination/sort helpers
│   ├── env/
│   │   ├── client.ts           # zod-validated NEXT_PUBLIC_* vars
│   │   └── server.ts           # zod-validated server vars (server-only)
│   ├── locale/
│   │   ├── types.ts
│   │   ├── get-copy.ts
│   │   ├── locale.store.ts     # Zustand — active locale (id | en)
│   │   ├── use-locale-copy.ts
│   │   └── index.ts
│   ├── query/
│   │   └── keys.ts             # centralized TanStack Query keys
│   └── utils.ts                # cn() helper
└── modules/
    └── home/                   # example feature module
        ├── components/
        │   └── home-page.tsx
        ├── hooks/
        │   └── use-home-copy.ts
        ├── home.locale.ts
        └── index.ts            # public exports only
```

### Module template (new feature)

```
src/modules/{name}/
├── components/                 # feature UI
├── stores/                     # Zustand (UI state only) — optional
├── hooks/                      # domain hooks (copy, SSE, etc.) — optional
├── {name}.types.ts             # Zod schemas + inferred types
├── {name}.api.ts               # pure Axios calls
├── {name}.queries.ts           # TanStack Query hooks
├── {name}.locale.ts            # id + en copy
└── index.ts                    # public exports only — never deep-import past this
```

### Route pattern

Routes stay thin; modules own the UI:

```tsx
// src/app/page.tsx
export { HomePage as default } from "@/modules/home";

// src/app/logs/page.tsx (example)
export { LogsPage as default } from "@/modules/logs";
```

Nested routes are fine (`app/logs/[id]/page.tsx`); keep modules flat (`modules/logs`, not `modules/logs/detail`).

### Conventions

| Path | Role |
| ---- | ---- |
| `src/app/**` | Routing only — compose from `@/modules/{name}` |
| `src/modules/{name}/` | Feature boundary (UI, API, queries, locale, stores) |
| `src/lib/` | Shared infra — never import from modules |
| `src/components/ui/` | Shared design primitives — add via shadcn MCP into `components/ui/` |
| `src/components/providers/` | App-level React providers |
| `src/hooks/` | Generic hooks with no domain imports |
| `.agents/skills/{name}/SKILL.md` | Agent playbooks — read before related UI or React work |
| `.cursor/mcp.json` | shadcn MCP — component discovery and install |

## When to use what

| Need                                     | Use                                              | Location                                                                  |
| ---------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------- |
| HTTP call to backend                     | Axios via `apiClient`                            | `modules/{name}/*.api.ts`                                                 |
| Fetch/cache server data in UI            | TanStack Query                                   | `modules/{name}/*.queries.ts`                                             |
| UI-only state (sidebar, draft, tabs)     | Zustand                                          | `modules/{name}/stores/*.store.ts`                                        |
| Feature UI                               | React components                                 | `modules/{name}/components/`                                              |
| Route page                               | Thin composition                                 | `app/**/page.tsx` → `@/modules/{name}`                                    |
| Shared design primitives                 | shadcn/ui via MCP                                | `components/ui/` — see MCP tools section below                            |
| Server Component data                    | call `*.api.ts` directly                         | page/layout server component                                              |
| Hide API keys / proxy                    | Route Handler                                    | `app/api/{route}/route.ts`                                                |
| SSE / WebSocket streaming                | Custom hook                                      | `modules/{name}/hooks/` — **not** TanStack Query                          |
| Generic debounce / media-query           | React hook                                       | `hooks/use-*.ts` — no domain imports                                      |
| User-facing UI text (id + en)            | `{module}.locale.ts` + locale hook               | `modules/{name}/{name}.locale.ts`                                         |
| Relative time ("2 menit yang lalu", etc.) | `useFormatRelativeTime()` / `formatRelativeTime` | `lib/locale/format-relative-time.ts`                                      |
| UI entrance / list stagger               | Motion (`motion`)                                | `modules/{name}/components/`                                              |
| Mobile layout / breakpoints              | Tailwind responsive + `useIsMobile()`              | `modules/{name}/components/` — see ui-mobile-rules                        |
| Tabular list UI (sort, filter, paginate) | TanStack Table via shared `DataTable`            | `components/ui/data-table*` + column defs in `modules/{name}/components/` |
| Server list query params (page, search)  | `ListQueryParams` + helpers                      | `lib/api/list-query.ts`                                                   |
| Page scroll shell                        | `overflow-y-auto` content wrapper in `AppShell`  | `modules/shell/components/app-shell.tsx`                                  |
| Internal table scroll                    | Shared `DataTable` flex + sticky header          | `components/ui/data-table.tsx`                                            |
| Internal panel / form scroll             | shadcn `ScrollArea`                              | `components/ui/scroll-area.tsx` — see ui-scroll-area-rules                |
| Numeric form field (amount, age, range)  | `NumberInput`                                    | `components/ui/number-input.tsx` — see ui-number-input-rules            |
| Icons (nav, actions, chrome)             | `AppIcon` + suffixed `*Icon` from `lucide-react` | `components/ui/app-icon.tsx`; icon refs in `modules/{name}/nav.ts` etc.   |
| Toast / notification feedback            | `gooeyToast` via wrapper                         | `components/ui/goey-toaster.tsx`; call from modules                       |

## Rules

1. **`app/` is routing-only** — import from `@/modules/{name}` public `index.ts`, never deep-import module internals.
2. **Never call `axios` or `apiClient` from components** — go through `*.api.ts` → `*.queries.ts`.
3. **Never store API data in Zustand** — use TanStack Query cache.
4. **Never use TanStack Query for SSE/WebSocket** — use dedicated hooks in `modules/{name}/hooks/`.
5. **Query keys live in `lib/query/keys.ts`** — no scattered inline string keys.
6. **Mutations invalidate related queries** via `queryClient.invalidateQueries({ queryKey: ... })`.
7. **New feature = new module** under `modules/` with `index.ts` public boundary.
8. **Modules don't import sibling modules** — compose in `app/` or extract to `lib/`.
9. **Never read `process.env` directly** — use `clientEnv` from `@/lib/env/client` or `serverEnv` from `@/lib/env/server`; add vars there + `.env.example`.
10. **Hook placement:** data → `*.queries.ts`; domain → `modules/{name}/hooks/`; generic → `src/hooks/`.

## New API endpoint checklist

1. Types → `modules/{name}/{name}.types.ts` (Zod schemas + inferred types)
2. Axios function → `modules/{name}/{name}.api.ts`
3. Query key → `lib/query/keys.ts`
4. Hook → `modules/{name}/{name}.queries.ts` (`useQuery` / `useMutation`)
5. UI → `modules/{name}/components/`; export via `index.ts`

## File placement quick reference

```
New feature?              → modules/{name}/ with index.ts
Fetch hook?               → modules/{name}/{name}.queries.ts
Domain interaction hook?  → modules/{name}/hooks/use-*.ts
Generic utility hook?     → hooks/use-*.ts
Feature UI state?         → modules/{name}/stores/{name}.store.ts
Shared UI primitive?      → components/ui/
Axios / interceptors?     → lib/api/client.ts
Env variable?             → lib/env/client.ts or lib/env/server.ts
Locale copy?              → modules/{name}/{name}.locale.ts
Relative time display?    → lib/locale/format-relative-time.ts + useFormatRelativeTime()
Tabular data UI?          → modules/{name}/components/{name}-columns.tsx + DataTable
Viewport-fit page layout?   → md:h-full md:min-h-0 md:overflow-hidden on page roots; see ui-layout-rules
Table internal scroll?      → DataTable ScrollArea on desktop (useIsMobile); page-flow on mobile
Panel / form scroll?      → ScrollArea in flex child; see ui-scroll-area-rules
Numeric form field?       → NumberInput from @/components/ui/number-input; see ui-number-input-rules
Number parse/format?      → lib/utils/number-input.ts
Table chrome copy?        → lib/locale/data-table.locale.ts + useDataTableCopy()
Table HTML primitive?     → components/ui/table.tsx (shadcn)
Next.js proxy route?      → app/api/{name}/route.ts
App icons?                → components/ui/app-icon.tsx (AppIcon wrapper)
Toast notifications?      → gooeyToast from @/components/ui/goey-toaster
Toaster mount?            → src/app/layout.tsx (once)
Clickable UI cursor?      → cursor-pointer on interactive elements; see ui-interaction-rules
```

<!-- END:architecture-rules -->

<!-- BEGIN:agent-skills -->

# Agent skills

When a task matches a skill below, read that skill's `SKILL.md` **before** implementing related work.

| Skill | Path | When to use |
| ----- | ---- | ----------- |
| vercel-react-best-practices | `.agents/skills/vercel-react-best-practices/SKILL.md` | React/Next.js write, review, refactor; data fetching; bundle/performance |
| vercel-composition-patterns | `.agents/skills/vercel-composition-patterns/SKILL.md` | Boolean-prop refactors; compound components; flexible component APIs |
| web-design-guidelines | `.agents/skills/web-design-guidelines/SKILL.md` | UI review, accessibility audit, UX best-practice checks |
| frontend-design | `.agents/skills/frontend-design/SKILL.md` | Distinctive, brief-driven aesthetics (marketing/product surfaces) |
| design-taste-frontend | `.agents/skills/design-taste-frontend/SKILL.md` | Landing pages, portfolios, redesigns — anti-slop |
| high-end-visual-design | `.agents/skills/high-end-visual-design/SKILL.md` | Agency-tier visuals, cinematic motion, premium layouts |
| minimalist-ui | `.agents/skills/minimalist-ui/SKILL.md` | Editorial minimal / utilitarian workspace UI |

## Choosing a design skill

Pick **one primary** design skill per task:

| If the task is… | Start with |
| --------------- | ---------- |
| Landing page, portfolio, or redesign | `design-taste-frontend` |
| Distinctive marketing UI from a creative brief | `frontend-design` |
| Premium / Awwwards-style motion and layout | `high-end-visual-design` |
| Clean editorial minimal (Notion/Linear-like) | `minimalist-ui` |
| Review existing UI for accessibility/UX | `web-design-guidelines` |

Stack code skills with design: `vercel-react-best-practices` (+ optionally `vercel-composition-patterns`) alongside one design skill.

## Rules

1. Read matching `SKILL.md` before coding — do not guess from memory.
2. Keep detailed rules in `.agents/skills/` only; AGENTS.md is the index.
3. New skills → `.agents/skills/{name}/SKILL.md` + register in this table.

<!-- END:agent-skills -->

<!-- BEGIN:mcp-tools -->

# MCP tools

Project MCP is configured in [`.cursor/mcp.json`](.cursor/mcp.json) (**shadcn**).

When adding or looking up UI components from registries:

1. Use the **shadcn MCP** server (`shadcn`).
2. Discover tool schemas first, then invoke — search/list/view items, get add commands, pull usage examples, and run the audit checklist after adding components.
3. Do not invent component APIs when MCP can provide them.
4. Add shared primitives to [`src/components/ui/`](src/components/ui/) per architecture rules; run `shadcn init` / MCP add on first use if `components.json` is missing.

<!-- END:mcp-tools -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
