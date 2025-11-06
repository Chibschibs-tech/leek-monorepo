# Leek Monorepo (V8)

Leek – online grocery for Morocco (leek.ma).

This monorepo contains:

- `apps/api` – NestJS + Prisma API (PostgreSQL, Redis-ready)
- `apps/admin` – Admin back-office (Next.js, EN)
- `apps/web` – Customer web storefront (Next.js, FR)
- `apps/mobile` – Expo / React Native app (FR)
- `packages/theme` – design tokens (Leek green/orange)
- `packages/ui` – shared 3D-ish PUREPLUCK-inspired components
- Landing page builder (Elementor-style, JSON-driven) rendered at `/lp/[slug]`

## Quickstart

- `docker-compose up -d` (Postgres + Redis)
- Copy `.env.example` to `.env` in `/apps/api`, `/apps/admin`, `/apps/web`, `/apps/mobile` as needed.
- In `apps/api`:
  - `pnpm install` (from repo root)
  - `pnpm prisma:generate`
  - `pnpm prisma:migrate dev --name init`
  - `pnpm prisma:seed`
  - `pnpm dev` → API on http://localhost:3000/v1
- In `apps/admin`: `pnpm dev -- -p 3002`
- In `apps/web`: `pnpm dev -- -p 3003`
- In `apps/mobile`: `pnpm dev` (Expo)
