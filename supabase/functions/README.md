# Push notifications setup

The app registers each signed-in user's Expo push token into the `push_tokens`
table automatically. To actually deliver notifications on new matches and
messages, deploy the `notify` Edge Function and wire it up to fire on insert.

This step is optional — everything else in the app works without it. Skip it
if you don't need background push notifications yet.

## 1. Deploy the function

```
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase functions deploy notify
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided automatically to
every Edge Function — no extra secrets to set.

## 2. Wire up the trigger

In the Supabase dashboard: **Database → Webhooks → Create a new webhook**.

Create two webhooks (one per table), both pointing at the deployed
function's URL (shown after `functions deploy` — looks like
`https://<project-ref>.supabase.co/functions/v1/notify`):

- Table: `matches`, Events: `Insert`
- Table: `messages`, Events: `Insert`

Set the HTTP method to `POST` and add an `Authorization: Bearer <anon-or-service-key>`
header if your project requires it for webhook calls.

That's it — new matches and messages will now trigger a push to the other
participant's device (as long as they've granted notification permission,
which only works on a physical device, not the iOS Simulator).
