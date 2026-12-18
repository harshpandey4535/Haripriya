# Hari Priya Engineering Works

Edit the 15 HTML pages directly. The homepage uses four assembly markers for the
inline warehouse diagrams drawn by `scripts/assembly.mjs`. Its layout lives in
`assets/hp-refresh/design.css`. Shared animation styles and interactions live in
`assets/hp-motion/`. The admin page does not load the motion layer.

## Local development

Use Node.js 20 or newer. No package installation is required.

```sh
npm test
npm run preview
```

Visit http://localhost:4173. Run `npm run build` after editing source files.
The build replaces `dist/`, including its generated public configuration.
With no Supabase credentials the preview uses demo content and cannot save changes.

## Vercel and Supabase

The existing project builds `main` with `npm run build` and serves `dist/`.
Keep its existing Supabase environment variables. For a local connection, copy
`.env.example` to `.env.local` and provide `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY` or the legacy `VITE_SUPABASE_ANON_KEY`.
These values are sent to browsers. Never use a service role or secret key.

For a new database only, apply `supabase/schema.sql`, create a Supabase Auth
user and allow-list its UUID in `public.admin_users`. Sign in at `/admin.html`
to manage projects, gallery images, reviews and enquiries.
