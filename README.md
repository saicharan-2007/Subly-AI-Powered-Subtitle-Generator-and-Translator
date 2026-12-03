# Subly — Supabase Edition

Subly is a local Node.js/Express subtitle studio with Supabase email/password authentication and per-user subtitle history.

## Setup

1. Extract this ZIP and open the extracted folder in VS Code.
2. Copy `.env.example` to `.env`.
3. Fill in your AssemblyAI key, Gemini key, Supabase project URL and Supabase publishable key. Do not add a Supabase secret/service-role key.
4. Your Supabase project must contain `public.subtitle_history` with columns `id` (uuid), `user_id` (uuid referencing `auth.users.id`), `file_name` (text), `language` (text), `caption_count` (integer), `segments` (jsonb), and `created_at` (timestamptz).
5. Enable RLS on the table and keep policies that allow authenticated users to SELECT and INSERT only rows where `auth.uid() = user_id`.
6. In Supabase Data API settings, expose the `public` schema and the `subtitle_history` table. Do not disable RLS or expose a service-role key.
7. In the VS Code terminal run `npm.cmd install`, then `npm.cmd start`.
8. Open [http://localhost:3000.](https://subly-ai.onrender.com/)

## Testing history saving

1. Sign in to Subly.
2. Generate subtitles for a small audio/video file.
3. Subly should show a confirmation that the project was saved.
4. In Supabase Table Editor, refresh `public.subtitle_history`. A new row should appear.
5. Sign out and sign back in. The saved project should appear under Recent Projects.

If saving fails, Subly now displays the actual Supabase error returned by the database. Common causes include the table not being exposed through the Data API, a missing column, a mismatched environment variable, or an RLS policy that does not match `auth.uid() = user_id`.

## Security notes

- The Supabase publishable key is served to the browser; it is intended for client use when RLS is correctly configured.
- The server verifies each user's Supabase access token with Supabase Auth before subtitle generation and history access.
- AssemblyAI and Gemini keys remain server-side in `.env`.
- Never share or commit `.env`. Never use the Supabase secret/service-role key in the browser.
- This is a local-development build, not yet hardened for public production deployment. Public deployment requires HTTPS, rate limiting, upload limits, abuse controls and operational monitoring.
