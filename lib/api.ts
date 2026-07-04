import { File } from 'expo-file-system';

import { supabase } from './supabase';

export type Role = 'Founder' | 'Graduate';

export type DbProfile = {
  id: string;
  user_id: string | null;
  name: string;
  age: number | null;
  role: Role;
  title: string;
  bio: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  image_url: string | null;
  tags: string[];
  created_at: string;
};

export type DbMessage = {
  id: string;
  match_id: string;
  sender_profile_id: string;
  body: string;
  created_at: string;
};

export type DbMatch = {
  id: string;
  profile_a: string;
  profile_b: string;
  created_at: string;
};

export async function getMyProfile(): Promise<DbProfile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function createMyProfile(fields: {
  name: string;
  role: Role;
  title: string;
  bio: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  image_url?: string;
}): Promise<DbProfile> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');

  const { data, error } = await supabase
    .from('profiles')
    .insert({ user_id: user.id, ...fields })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function updateMyProfile(
  profileId: string,
  fields: Partial<
    Pick<
      DbProfile,
      'name' | 'title' | 'bio' | 'location' | 'tags' | 'latitude' | 'longitude' | 'image_url'
    >
  >,
): Promise<DbProfile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(fields)
    .eq('id', profileId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function updatePushToken(profileId: string, token: string) {
  const { error } = await supabase
    .from('push_tokens')
    .upsert({ profile_id: profileId, token, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function uploadAvatar(userId: string, localUri: string): Promise<string> {
  const file = new File(localUri);
  const arrayBuffer = await file.arrayBuffer();
  const path = `${userId}/avatar-${Date.now()}.jpg`;

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, arrayBuffer, { contentType: 'image/jpeg', upsert: true });
  if (error) throw error;

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return data.publicUrl;
}

export async function getDiscoverQueue(myProfileId: string): Promise<DbProfile[]> {
  const { data: swiped, error: swipedError } = await supabase
    .from('swipes')
    .select('target_profile_id')
    .eq('swiper_profile_id', myProfileId);
  if (swipedError) throw swipedError;

  const excludeIds = [myProfileId, ...(swiped ?? []).map((s) => s.target_profile_id)];

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .not('id', 'in', `(${excludeIds.join(',')})`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function recordSwipe(targetProfileId: string, direction: 'like' | 'pass') {
  const { data, error } = await supabase
    .rpc('record_swipe', { target: targetProfileId, dir: direction })
    .single();
  if (error) throw error;
  return data as { matched: boolean; match_id: string | null };
}

export async function getMatches(myProfileId: string): Promise<(DbMatch & { profile: DbProfile })[]> {
  const { data, error } = await supabase
    .from('matches')
    .select('*, profile_a_data:profiles!matches_profile_a_fkey(*), profile_b_data:profiles!matches_profile_b_fkey(*)')
    .or(`profile_a.eq.${myProfileId},profile_b.eq.${myProfileId}`)
    .order('created_at', { ascending: false });
  if (error) throw error;

  return (data ?? [])
    .map((row: any) => ({
      id: row.id,
      profile_a: row.profile_a,
      profile_b: row.profile_b,
      created_at: row.created_at,
      profile: row.profile_a === myProfileId ? row.profile_b_data : row.profile_a_data,
    }))
    // A blocked pair's profile row is hidden by RLS and comes back null —
    // drop those rather than rendering a broken match card.
    .filter((match) => match.profile != null);
}

export async function blockProfile(myProfileId: string, targetProfileId: string) {
  const { error } = await supabase
    .from('blocks')
    .insert({ blocker_profile_id: myProfileId, blocked_profile_id: targetProfileId });
  if (error) throw error;
}

export async function reportProfile(
  myProfileId: string,
  targetProfileId: string,
  reason: string,
) {
  const { error } = await supabase
    .from('reports')
    .insert({ reporter_profile_id: myProfileId, reported_profile_id: targetProfileId, reason });
  if (error) throw error;
}

export async function getMessages(matchId: string): Promise<DbMessage[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('match_id', matchId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function sendMessage(matchId: string, senderProfileId: string, body: string) {
  const { error } = await supabase
    .from('messages')
    .insert({ match_id: matchId, sender_profile_id: senderProfileId, body });
  if (error) throw error;
}

export function subscribeToMessages(matchId: string, onInsert: (message: DbMessage) => void) {
  const channel = supabase
    .channel(`messages:${matchId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `match_id=eq.${matchId}` },
      (payload) => onInsert(payload.new as DbMessage),
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
