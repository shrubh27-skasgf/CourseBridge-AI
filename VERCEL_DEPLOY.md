# Vercel deployment checklist

- [ ] Upload this folder's contents to a GitHub repository.
- [ ] Import the repository into Vercel (Next.js auto-detected).
- [ ] Add `GEMINI_API_KEY` as a server-only environment variable.
- [ ] Add Supabase URL and publishable/anon key.
- [ ] Add Firebase web config only if using Firebase Analytics.
- [ ] Run `supabase/schema.sql` in Supabase SQL Editor.
- [ ] Set Supabase Site URL and Redirect URL to the deployed Vercel domain.
- [ ] Deploy and test sign-up, sign-in, AI chat, and mobile layout.
- [ ] Do not put secrets in source code or commit `.env.local`.
