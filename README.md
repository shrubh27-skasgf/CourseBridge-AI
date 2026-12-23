# CourseBridge AI

A polished, responsive student workspace built with Next.js, Supabase-ready authentication, Gemini server API, and optional Firebase Analytics. Designed for deployment on Vercel.

## What is working in this starter
- Responsive student dashboard and navigation
- Course, assignment, and personal notes UI (local browser preview storage)
- Assignment completion and due-date views
- Gemini Study Buddy through a server-only `/api/ai` route
- Syllabus text extraction into a course and assignment list (verify extracted dates)
- Supabase email/password sign-up and sign-in when environment variables are configured
- Firebase Analytics initialization when Firebase web configuration is provided
- Supabase SQL schema with row-level security starter policies

## Important current limitations
The dashboard's course/assignment/note records are currently stored in browser localStorage. Authentication is wired to Supabase, but CRUD persistence for those records has not yet been connected to Supabase tables. The Community screen is a placeholder; public note sharing needs moderation/reporting and database UI before launch. Syllabus input currently accepts pasted text, not file uploads. Firebase Analytics is optional; push notifications are not implemented. Do not advertise these unfinished features as production-ready.

## Deploy using GitHub + Vercel (no local coding app required)
1. Create a GitHub account if needed and create a new **private** repository named `coursebridge-ai`.
2. On GitHub, choose **Add file → Upload files**. Upload the *contents* of this folder (including `app`, `lib`, `supabase`, `package.json`, and config files), then commit.
3. In Vercel, choose **Add New → Project**, import the `coursebridge-ai` GitHub repository, and keep the detected Next.js settings.
4. Before deploying, open **Environment Variables** in Vercel and add the variables listed in `.env.example`. Add them to Production, Preview, and Development as desired. Never upload `.env.local` or a secret key to GitHub.
5. Deploy. After changing environment variables, redeploy for changes to take effect.

## Supabase setup
1. Create a Supabase project on the free plan.
2. In Project Settings → API (or API Keys), copy the Project URL and the publishable/anon key.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel. These browser client values are designed to be public; database protection comes from Row Level Security (RLS).
4. Open SQL Editor in Supabase and run `supabase/schema.sql`.
5. In Authentication → URL Configuration, set Site URL to your Vercel deployment URL and add that URL to Redirect URLs.
6. Never put the Supabase `service_role` key in browser code or a `NEXT_PUBLIC_` variable.

## Gemini setup
1. Create an API key in Google AI Studio.
2. Add it to Vercel as `GEMINI_API_KEY` (no `NEXT_PUBLIC_` prefix).
3. Optional: set `GEMINI_MODEL` to a model available to your API key. Default is `gemini-2.5-flash`.
4. The browser calls your own `/api/ai` endpoint; the secret remains on the server.

## Firebase setup (optional)
1. Create a Firebase project and register a Web App.
2. Copy the web app config values into the `NEXT_PUBLIC_FIREBASE_*` variables shown in `.env.example`.
3. Enable Analytics in Firebase if you want it. Firebase web config/API key is not a service-account secret, but configure Firebase restrictions and authorized domains where available.
4. Do not paste a Firebase Admin service-account private key into the browser or GitHub. Push notifications are not included in this starter.

## Security notes
- Never share passwords, Gemini API keys, Supabase service-role keys, Firebase Admin private keys, recovery codes, or full service-account JSON in chat.
- Store secrets in Vercel Project → Settings → Environment Variables.
- A Supabase publishable/anon key is intended for client use only when RLS is correctly configured.
- Use a private GitHub repository while developing. Keep `.env*` files out of Git.
- Add rate limiting, abuse controls, and appropriate privacy/age policies before opening AI endpoints/community features publicly.
