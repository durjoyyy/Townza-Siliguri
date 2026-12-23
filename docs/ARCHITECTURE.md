# Townza Architecture

Townza uses the Next.js App Router with server components as the default. Interactive behavior is kept minimal for the Phase 1 foundation.

## Structure

- `src/app`: routes, metadata, sitemap and robots
- `src/components`: shared layout, cards and media components
- `src/config`: site and city configuration
- `src/data`: typed seed records and repository functions
- `src/types`: reusable content types
- `public/images`: local optimized photography; credits and usage in `ASSET_MANIFEST.md`
- `docs`: architecture, design, content and asset records

## Content

Seed records are TypeScript data and are retrieved through repository functions. Date-dependent events are filtered from an injected `Date`, defaulting to the runtime date. Display formatting uses `Asia/Kolkata`.

## Future expansion

Every phase should preserve existing Siliguri records and add relevant, sourced content alongside new functionality. Check for matching names, IDs, slugs and sources first. Keep records in the static TypeScript datasets, with original summaries, ISO dates, links and licensed photographs. Record each asset in the manifest. Source checks do not imply a business relationship.

Demo offers are fictional, never have a redemption flow, and are distinct from time-limited verified offers. No authentication, payments, databases or external APIs are needed.
