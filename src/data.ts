import { supabase } from './supabase';

export const LIST_SELECT =
  'id,owner_id,title,category,cover,note,created_at,owner:profiles!lists_owner_id_fkey(*),items:list_items(*)';

export async function loadLists() {
  const { data, error } = await supabase
    .from('lists')
    .select(LIST_SELECT)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as any[];
}

export async function loadCheckins() {
  const { data } = await supabase.from('checkins').select('item_id,user_id');
  return (data || []) as { item_id: string; user_id: string }[];
}

export async function loadFollows() {
  const { data } = await supabase.from('follows').select('follower_id,followee_id');
  return (data || []) as { follower_id: string; followee_id: string }[];
}

export function triedPct(itemIds: string[], checkins: { item_id: string }[]) {
  if (!itemIds.length) return 0;
  const tried = new Set(checkins.filter((c) => itemIds.includes(c.item_id)).map((c) => c.item_id));
  return Math.round((tried.size / itemIds.length) * 100);
}
