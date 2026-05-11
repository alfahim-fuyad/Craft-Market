# HeartMade Store

A full-stack premium handmade eCommerce marketplace for cakes, crafts, crochet, and artworks.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/heartmade-store run dev` — run the frontend (port 18557)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS v4, Framer Motion, next-themes, shadcn/ui components, Wouter router
- API: Express 5, Pino logger
- DB: PostgreSQL + Drizzle ORM (11 schema files)
- Auth: JWT (SESSION_SECRET), bcryptjs
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec) → `lib/api-client-react`
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/heartmade-store/src/pages/` — all page components (Home, Products, ProductDetail, Cart, Wishlist, Orders, OrderDetail, Profile, Admin, Login, Register)
- `artifacts/heartmade-store/src/components/layout/` — Navbar, Footer, Layout
- `artifacts/heartmade-store/src/lib/auth.tsx` — JWT auth context (token in localStorage)
- `artifacts/api-server/src/routes/` — 12 Express route files
- `artifacts/api-server/src/middlewares/auth.ts` — JWT middleware
- `lib/db/src/schema/` — 11 Drizzle schema files
- `lib/api-client-react/src/generated/` — Orval-generated React Query hooks
- `lib/api-spec/openapi.yaml` — source of truth for the API contract

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed React Query hooks used in all pages
- Products route `/api/products/:id` accepts both numeric ID and slug (checks `isNaN`)
- JWT tokens stored in localStorage and attached via `setAuthTokenGetter` from api-client-react
- All price fields stored as PostgreSQL `numeric` type, parsed to `float` in formatProduct()
- Product images stored in separate `product_images` table with `is_primary` flag

## Product

- Home: Hero banner, category grid, featured products, trending section, newsletter signup
- Products: Grid with search, category filter, sort, pagination
- Product detail: Image gallery, add to cart, wishlist, reviews with star ratings
- Cart: Item management, coupon codes (HEART10=10%, SAVE15=$15 off), checkout with address selection
- Wishlist: Save items for later
- Orders: Order history and detail with shipment tracking progress
- Profile: Account info, saved addresses, link to orders
- Admin dashboard: Stats overview, order management, product listing, coupon creation
- Auth: Register, login with JWT, dark/light mode toggle

## User preferences

- Demo admin credentials: admin@heartmade.store / admin123
- Demo customer: sarah@example.com / admin123
- Demo coupon codes: HEART10 (10% off), SAVE15 ($15 off)

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing openapi.yaml
- After DB schema changes, run `pnpm --filter @workspace/db run push`
- The API server must rebuild before changes take effect (it bundles with esbuild)
- Product images use Unsplash URLs — may need a referrer policy for production

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
