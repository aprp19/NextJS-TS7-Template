# Next.js + TypeScript 7 Template

A starter for Next.js apps type-checked with the native TypeScript 7 compiler, organized by feature module.

## Stack

- Next.js 16 (App Router, React Compiler) and React 19
- TypeScript 7
- Tailwind CSS 4, ready for shadcn/ui components
- TanStack Query, Axios and Zod for data
- TanStack Table
- Zustand for UI state
- Oxlint with type-aware rules

Exact versions are in [`package.json`](package.json).

## Getting started

You need Node.js and npm. The template is developed on Node.js 26.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Does |
| ------- | ---- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production, including the type check |
| `npm run start` | Serve the production build |
| `npm run typecheck` | Generate route types, then run `tsc --noEmit` |
| `npm run lint` | Run type-aware lint |
| `npm run lint:fix` | Run lint and apply fixes |

## Environment variables

All have defaults, so the app runs without an env file.

| Variable | Default | Validated in |
| -------- | ------- | ------------ |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | `src/lib/env/client.ts`, `src/lib/env/server.ts` |
| `APP_ENV` | `DEV` (`DEV`, `STAG` or `PROD`) | `src/lib/env/server.ts` |
| `APP_PORT` | `3000` | `src/lib/env/server.ts` |

`NEXT_PUBLIC_API_URL` is the backend address without a path. Put prefixes such as `/api` in the request paths in `*.api.ts`.

`APP_PORT` is only exposed to server code. It does not change the port `npm run dev` listens on.

## Project structure

```text
src/
├── app/          # routes only; pages re-export from modules
├── components/   # shared providers and UI primitives
├── lib/          # API client, env, locale, query keys, utilities
└── modules/      # one folder per feature (see modules/home)
```

To add a feature, create `src/modules/{name}/` with an `index.ts` that exports its public parts, then add a route:

```tsx
// src/app/products/page.tsx
export { ProductsPage as default } from "@/modules/products";
```

UI text is written in Indonesian (`id`, the default) and English (`en`).

The full architecture rules are in [`AGENTS.md`](AGENTS.md).

## TypeScript 7

- Use `npm run typecheck` rather than `tsc` alone. Route types such as `LayoutProps` have to be generated first.
- In VS Code or Cursor, install the recommended `TypeScriptTeam.native-preview` extension to use TypeScript 7 in the editor.
- TypeScript 7.0 does not load language service plugins, so the Next.js editor plugin listed in `tsconfig.json` is inactive there.
- TypeScript 7.0 has no JavaScript compiler API. Tools that depend on it, such as `typescript-eslint`, will not work.

## AI agent setup

- [`AGENTS.md`](AGENTS.md) holds the project rules for coding agents.
- `.agents/skills/` holds task playbooks for React and UI design work.
- [`.cursor/mcp.json`](.cursor/mcp.json) configures the shadcn MCP server.
