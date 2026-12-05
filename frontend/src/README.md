# Frontend source structure

The frontend is organised by responsibility so page code, reusable controls and feature sections remain easy to locate.

- `public/` — the customer-facing website. It has no imports from `admin/`.
  - `App.tsx` — public route composition.
  - `pages/` — complete public pages and page-specific views.
  - `articles/` — article detail views.
  - `company/` — About, Contact and legal pages.
  - `libraries/` — shared public content-library views.
  - `search/` and `statistics/` — dedicated public results views.
  - `services/` — one file per independent service page plus the shared service layout.
  - `sections/` — reusable public sections; homepage sections live in `sections/home/`.
  - `components/` — public forms, navigation, header and footer.
  - `content/` — typed content maps, image delivery helpers and structured data.
- `admin/` — the authenticated staff application. It has no imports from `public/`.
  - `Admin.tsx` — admin route and workspace composition.
  - `components/` — dashboard-only controls and workspaces.
  - `editor/` — Tiptap, rich-media evidence and editor extensions.
- `shared/ui/` — small presentation primitives used by both applications.
- `entry-client.tsx` and `entry-server.tsx` — client hydration and SSR entry points.
- `styles.css` — global Tailwind layers and project styles.

Add a file to the narrowest relevant folder. Public code must not import from `admin/`, and admin code must not import from `public/`. Place a component in `shared/` only when both applications use it.
