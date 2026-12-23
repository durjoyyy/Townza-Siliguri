# Townza

Townza is a hyperlocal discovery foundation for Siliguri, West Bengal. It is built with Next.js App Router, React, TypeScript and Tailwind CSS.

## Requirements

- Node.js 20 or later
- npm 10 or later

## Local development

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Quality checks

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
```

## Environment

Copy `.env.example` to `.env.local` when overriding the public site URL. No secrets are required for Phase 1.

## Netlify deployment

1. Push the project to GitHub.
2. In Netlify, choose **Add new project** → **Import an existing project**.
3. Select the GitHub repository.
4. Use `npm run build` as the build command and `.next` as the publish directory.
5. Add `@netlify/plugin-nextjs` through the included `netlify.toml`, or enable the Next.js runtime in Netlify's build settings.
6. Optionally set `NEXT_PUBLIC_SITE_URL` to the production domain.
7. Deploy.

The app supports optional Supabase authentication. It contains no payment integration or local-only absolute paths.

See [Google authentication setup](docs/GOOGLE_AUTH_SETUP.md) and [phone OTP setup](docs/PHONE_OTP_SETUP.md). Authentication requires external provider configuration; phone OTP is disabled until hCaptcha is configured. Account data is not yet synced to a database.

## Personalisation

Interests, preferred area, saved items, the ten most recent unique views and up to eight search terms are stored only in the browser in the versioned `townza-personalisation-v1` localStorage record. My Townza can clear or reset this data. Storage failures are reported in the interface; preferences do not sync across devices.

Search and recommendations use the local static catalogue. Event filters use Siliguri local dates, and calendar downloads preserve date-only events without inventing times. Offers labelled demo are fictional and cannot be redeemed.

## Siliguri Today

- **Live cities:** only cities in `liveCitySlugs` (`src/config/curationCities.ts`) can be selected. The other configured cities and their news feeds are kept; add a slug to launch one.
- **Weather and AQI:** `src/lib/cityConditions.ts` reads Open-Meteo and caches each reading for 15 minutes. AQI is a modelled estimate on the US scale. The free API is for non-commercial use only, so get a paid plan before running ads, sponsorships or subscriptions.
- **Tips:** anyone can view and fill in `/tell-us` without an account. Submissions are disabled in production until a secure hosted store and spam protection are available; local development saves to the ignored `data/townza-tips.sqlite`, which holds contact details.
- **Demo offers:** kept in `src/data/offers.ts` and hidden by `siteConfig.showDemoOffers`.
- **Previous homepage:** saved in `docs/archive/homepage-before-siliguri-today`.
