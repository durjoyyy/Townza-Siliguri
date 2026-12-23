# Local AI city curation prototype

This prototype runs only in local development. It reads publisher RSS feeds, asks the selected provider (Groq or Gemini) to select and summarize recent city-relevant stories, and stores the result in a local SQLite database. It does not use Supabase, Google News RSS, paid search grounding, or a cloud scheduler.

## What it curates

News feeds are configured for Siliguri, Bengaluru, Kolkata, Delhi, Mumbai, Hyderabad, Chennai, Guwahati, and Jalpaiguri. Stories are limited to the last 72 hours and retain a link to the publisher. The model cannot choose a new headline, source, or event; a draft is saved only when its city evidence matches text in the original RSS entry. Jalpaiguri uses both a city-specific and a regional feed, so there may be no qualifying recent stories.

Curated stories, including previously pending stories, appear in **News** without manual review. They are labelled as AI summaries and link to their original sources. Automated checks do not verify every claim, and summaries may be inaccurate. Previously rejected stories stay hidden. If a feed's title, description, or publication date changes, its old summary is hidden until it can be regenerated. Existing Siliguri stories are separate, previously published content.

No official event feeds are connected yet. Event listings therefore remain unpublished in this prototype until an organizer, venue, or official ticketing source can confirm the date and venue. AI output alone is not event verification.

## One-time setup

1. Create an API key in the selected provider's console. Do not paste keys into chat, source code, or a `NEXT_PUBLIC_` variable. If a key has been shared, revoke it and create a replacement.
2. Open the existing `.env.local` file in the project root. Keep its existing settings and add these lines for Groq:

   ```env
   CURATION_PROVIDER=groq
   GROQ_API_KEY=your_key_here
   ```

   `.env.local` is ignored by Git. The key stays server-side. The default Groq model is `openai/gpt-oss-20b`; `GROQ_MODEL` optionally overrides it. To use the retained Gemini integration instead, set `CURATION_PROVIDER=gemini` and `GEMINI_API_KEY` (with optional `GEMINI_MODEL`). Existing setups without `CURATION_PROVIDER` continue to use Gemini. Never put real keys in `.env.example`.
3. Stop and restart the local Next.js development server so it reads the new variable:

   ```powershell
   npm run dev
   ```

4. Open `http://localhost:3000/`, choose a city, and open **News**. Your selected city is saved in a browser cookie.
5. Expand **Update local news**, check the active provider and click **Refresh this city**. The result states whether the provider responded or no model request was needed. Refreshes are manual and limited to once every three hours per city. Validated stories appear without approval. The update controls are only available in development mode.

The old `/city-updates?city=...` links redirect to News and select the specified city. Current place and event records are in Siliguri; other cities show empty states until actual local listings are added.

### Inspect the refresh response

The browser calls the local `/api/local-curation/refresh` endpoint; the provider request runs on the server and is not visible as a separate browser Network entry. Open browser Developer Tools → **Network**, select **Fetch/XHR**, then refresh a city and open the local `refresh` request's **Response** tab. Its JSON shows the provider, whether a model request happened, counts, and validated stories in the `drafts` field. This is not the raw provider response and does not include credentials. No model request occurs if no new eligible articles remain.

Feed images are credited illustrative photographs, not photographs of the reported event. Curated stories use locally stored generic illustrations selected from headline keywords, with a neutral fallback; publisher photographs are not automatically copied. Review each image's relevance and rights before publishing.

## Local storage and costs

The database is created at `data/townza-curation.sqlite` and is ignored by Git. It stays on this computer unless you copy or delete it.

The app avoids sending already saved, unchanged stories to the model again. It removes tracking parameters when comparing URLs and suppresses matching normalized headlines, but differently worded reports of the same event may still appear. Articles the model did not select can be reconsidered after 24 hours or sooner if the feed entry changes. If no eligible new or changed articles remain, no model request is made. Groq processes at most 10 candidates per refresh to limit token usage; Gemini processes at most 30. A per-city lock prevents overlapping refreshes in the same local database.

Groq and Google may change available free quota and pricing; this prototype cannot guarantee zero cost. Review your selected provider's account limits and billing before use. No automatic polling runs while the app is idle. Article excerpts are sent to the selected provider; consult its data policy and the publishers' terms before use.

This is a local development tool without production authorization. Do not expose the development server to the internet. Stored articles and their previous review states persist locally, including stories older than the display window.

## Sources

The news feeds are from Siliguri Times, The Indian Express, The Hindu, and The Assam Tribune. The app stores short AI-generated summaries and source links, not full publisher articles. Feed availability and publisher terms can change; remove or replace a source if its feed stops working or its terms do not permit this personal test.
