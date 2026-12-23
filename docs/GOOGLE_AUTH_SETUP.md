# Google authentication setup

The application uses Supabase SSR cookies and the PKCE authorization-code exchange. Public browsing remains available without signing in.

1. In Supabase, enable the Google provider. In Google Cloud, configure the OAuth consent screen and create a Web application OAuth client.
2. Set Google's authorized redirect URI to the Supabase callback shown on the Google provider page, normally `https://<project-ref>.supabase.co/auth/v1/callback`. Put the Google client ID and secret in Supabase, not in application environment variables.
3. Configure the Supabase Site URL and allowlist exact app callback URLs, including `http://localhost:3000/auth/callback` and `https://<production-host>/auth/callback`. Allow specific trusted Netlify preview callback URLs or a narrowly scoped preview pattern. Do not allow arbitrary domains.
4. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the relevant Netlify environments and in `.env.local` for development. `NEXT_PUBLIC_SITE_URL` remains the canonical public site URL. Never expose a service-role key.
5. To support connecting Google from account settings, enable manual identity linking in Supabase. Test an identity already owned by another user; do not merge accounts manually. Supabase may automatically link identities sharing a verified email under its own rules; review those rules before enabling the provider.
6. Confirm sign-in, cancellation, callback failures, refresh, sign-out, and account linking in each environment. Verify CDN responses carrying sessions are not cached.

## Troubleshooting

- **"Sign-in is not configured yet":** the browser build is missing `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Set both in Netlify's environment variables for the deployed context and redeploy; Next.js embeds public variables when the app is built. For local development, set them in `.env.local` and restart the development server.
- If Google opens but rejects an account, check the Google OAuth consent screen's publishing status and test-user restrictions, and confirm the Supabase provider and callback URLs above.

## Current limitations

The app does not yet provision or synchronize a profiles table or personal data. Guest favourites remain on the device and are not migrated to a cloud account. Connecting a phone number to an existing account is not implemented. Do not advertise cross-device sync until those features and RLS have been implemented and verified.
