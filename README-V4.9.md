# MixLab V4.9 / Rhyme Families + Cloud Accounts

## What's new
- Rhyme-family highlighting now considers every word in the lyric notepad, not only the last word of each bar.
- Exact-rhyme families are connected across lines. For example, `away`, `stay`, `day`, and `play` can share one color family when returned by the pronunciation-based rhyme service.
- A word is not highlighted merely because it repeats. A family needs at least two distinct words. Single-letter words such as `a` and `I` remain excluded.
- Added optional Supabase-backed Google and Apple OAuth sign-in and per-account cloud sync for MixLab local-storage data, including lyrics drafts, saved custom chains, notes, favorites and preferences.
- Guest mode remains available and continues to store data locally.

## Enable Google / Apple sign-in
This is a static PWA, so OAuth and cloud storage require a Supabase project owned/configured by the site operator. No credentials or project secrets are bundled.

1. Create a Supabase project.
2. In Supabase SQL Editor, run `SUPABASE-SETUP.sql`.
3. In Authentication > URL Configuration, add your deployed HTTPS origin to the allowed redirect URLs. Also set the Site URL.
4. In Authentication > Providers, enable Google and Apple and enter each provider's OAuth credentials. Apple requires an Apple Developer account, Services ID, key, and associated domain configuration.
5. Open MixLab > Account, enter the Supabase Project URL and the public anon/publishable key, and save.
6. Sign in with Google or Apple. MixLab uploads this browser's local `mixlab-*` data and restores cloud-only keys that are not present locally.

Only the public anon/publishable key belongs in the browser. Never enter a Supabase service-role key. Row Level Security policies in the supplied SQL restrict rows to the authenticated user.

## Sync behavior and limitations
- Guest mode and existing local data remain intact.
- On first sign-in from a device, local keys are uploaded; cloud-only keys are then restored when a local key is absent.
- If the same key exists both locally and remotely, the current device's local copy wins during that initial merge. This version does not yet implement conflict resolution, revision history, shared collaboration, or encrypted-at-rest client-side content encryption beyond Supabase's managed storage protections.
- The app must be served over HTTPS for production OAuth redirects and service-worker support.
- Google/Apple sign-in will not work until the operator configures provider credentials and redirect URLs in Supabase.

## Validation
The inline application JavaScript and service worker should be checked with Node.js syntax validation. ZIP integrity should be checked after packaging. A real OAuth round-trip requires a configured Supabase project and must be tested on the deployed HTTPS domain.
