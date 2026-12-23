# Event submissions

Event submissions are private, authenticated records and are never published directly.

1. Configure the existing Supabase URL and publishable key environment variables.
2. Apply `supabase/migrations/20261223000000_event_submissions.sql` to the Supabase project.
3. Enable the desired sign-in provider(s) in Supabase Auth and set the callback URL as documented in the auth setup guide.
4. Open `/events/submit`, complete the event details, and sign in when prompted. A draft is kept in that browser session while the submitter signs in.
5. Confirm the response says the event was submitted for review. If Supabase is not configured or the write fails, the UI reports an error and keeps the local draft.

The API verifies the session with Supabase `getUser()`, validates fields and URLs, and only inserts records with `pending` status. RLS limits reads to the submitter and permits inserts only for that user's pending submissions. There is no public read policy, public write policy, service-role key, or automatic publishing step. Moderation and publishing are a separate operational process.
