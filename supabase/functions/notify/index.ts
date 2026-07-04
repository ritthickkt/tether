// Supabase Edge Function: sends an Expo push notification when a new match
// or message row is inserted. Triggered by a Database Webhook (see
// ../README.md for setup) rather than called directly by the app, since it
// needs the service-role key to read every user's push token.
import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

type WebhookPayload = {
  type: 'INSERT';
  table: 'matches' | 'messages';
  record: Record<string, any>;
};

async function sendExpoPush(pushToken: string, title: string, body: string) {
  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ to: pushToken, title, body, sound: 'default' }),
  });
}

async function getPushToken(profileId: string): Promise<string | null> {
  const { data } = await supabase
    .from('push_tokens')
    .select('token')
    .eq('profile_id', profileId)
    .maybeSingle();
  return data?.token ?? null;
}

async function getProfileName(profileId: string): Promise<string> {
  const { data } = await supabase.from('profiles').select('name').eq('id', profileId).maybeSingle();
  return data?.name ?? 'Someone';
}

Deno.serve(async (req) => {
  const payload: WebhookPayload = await req.json();

  if (payload.table === 'matches') {
    const { profile_a, profile_b } = payload.record;
    const [nameA, nameB] = await Promise.all([getProfileName(profile_a), getProfileName(profile_b)]);

    for (const [recipient, otherName] of [
      [profile_a, nameB],
      [profile_b, nameA],
    ] as const) {
      const token = await getPushToken(recipient);
      if (token) await sendExpoPush(token, "It's a match!", `You and ${otherName} matched on Tether.`);
    }
  }

  if (payload.table === 'messages') {
    const { match_id, sender_profile_id, body } = payload.record;
    const { data: match } = await supabase
      .from('matches')
      .select('profile_a, profile_b')
      .eq('id', match_id)
      .maybeSingle();
    if (!match) return new Response('ok');

    const recipient = match.profile_a === sender_profile_id ? match.profile_b : match.profile_a;
    const [token, senderName] = await Promise.all([
      getPushToken(recipient),
      getProfileName(sender_profile_id),
    ]);
    if (token) await sendExpoPush(token, senderName, body);
  }

  return new Response('ok');
});
