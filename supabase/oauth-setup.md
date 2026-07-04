# Google / LinkedIn sign-in setup

The app has working code for "Continue with Google" and "Continue with
LinkedIn" on the Sign In screen, but each provider needs to be configured in
your Supabase project before it'll actually work. This is optional — skip it
if you don't need social login yet, email/password sign-in works without it.

## Google

1. In [Google Cloud Console](https://console.cloud.google.com/), create an
   OAuth 2.0 Client ID (type: Web application).
2. Add this Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. In the Supabase dashboard: **Authentication → Providers → Google**, paste
   the Client ID and Client Secret, and enable the provider.

## LinkedIn

1. Create an app at the [LinkedIn Developer Portal](https://www.linkedin.com/developers/apps),
   and add the "Sign In with LinkedIn using OpenID Connect" product.
2. Add the same redirect URI as above: `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. In the Supabase dashboard: **Authentication → Providers → LinkedIn (OIDC)**,
   paste the Client ID and Client Secret, and enable the provider.

## A note on testing in Expo Go

The app's deep-link redirect (used to hand control back from the browser
after the user approves the OAuth consent screen) resolves differently in
Expo Go vs. a standalone/dev-client build — in Expo Go it's a dynamic
`exp://<your-current-tunnel-ip>` URL that changes between sessions, which
Supabase's redirect allowlist can't pin down reliably. Google/LinkedIn
sign-in is expected to work reliably once you build a dev client or
standalone app (where the redirect is the stable `tether://` scheme from
`app.json`) — if it's flaky in Expo Go during development, that's why.
