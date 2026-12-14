# Hari Priya Engineering Works | live CMS website

Client-approved multi-page website, plus project gallery, customer reviews, enquiries and secure admin dashboard.

**Repository build:** The complete website source is stored in `haripriya-site-source.tar.br`. The root `build.mjs` automatically unpacks it, then builds the public `dist/` directory for Vercel. There is **no BAT file**.

## Publish via Vercel

1. Import this repository; branch `main`.
2. Framework: **Other**.
3. Build command: `npm run build`. Output directory: `dist`.
4. Create a Supabase project and run `supabase/schema.sql` from the extracted source archive.
5. Create the admin in Supabase Auth, then add its UUID to the `public.admin_users` table (full SQL in the source README).
6. Set Vercel environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`). Never expose secret/service_role keys.
7. Redeploy, then visit `/admin.html`.

Until Supabase credentials and schema are configured, the site shows the approved design in demo mode; login, publishing, and form submissions cannot save data.

## Development source

Download `haripriya-site-source.tar.br`, decompress Brotli then extract TAR. Inside are **15 HTML pages**, JavaScript, CSS, assets, `supabase/schema.sql`, and a comprehensive README with setup instructions.

The old archive-only deployment lacked a proper index and assets. This build now creates `dist/index.html` and all other pages/assets.
