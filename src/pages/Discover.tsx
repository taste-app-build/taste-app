import { useContext, useEffect, useState } from 'react';
import { ProfileCtx } from '../App';
import { supabase } from '../supabase';
import type { Item, ListRow } from '../types';
import { loadCheckins, loadFollows, loadLists } from '../data';
import ListCard from '../ListCard';

export default function Discover() {
  const me = useContext(ProfileCtx);
  const [lists, setLists] = useState<ListRow[]>([]);
  const [checkins, setCheckins] = useState<{ item_id: string; user_id: string }[]>([]);
  const [followees, setFollowees] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  async function refresh() {
    if (!me) return;
    const [ls, cs, fs] = await Promise.all([loadLists(), loadCheckins(), loadFollows()]);
    setFollowees(new Set(fs.filter((f) => f.follower_id === me.id).map((f) => f.followee_id)));
    setCheckins(cs);
    setLists(ls.filter((l) => l.owner_id !== me.id));
    setLoading(false);
  }

  useEffect(() => { refresh(); }, [me?.id]);

  async function toggleCheckin(item: Item, checked: boolean) {
    if (!me) return;
    if (checked) await supabase.from('checkins').insert({ user_id: me.id, item_id: item.id });
    else await supabase.from('checkins').delete().eq('user_id', me.id).eq('item_id', item.id);
    refresh();
  }

  async function toggleFollow(ownerId: string) {
    if (!me) return;
    if (followees.has(ownerId)) {
      await supabase.from('follows').delete().eq('follower_id', me.id).eq('followee_id', ownerId);
    } else {
      await supabase.from('follows').insert({ follower_id: me.id, followee_id: ownerId });
    }
    refresh();
  }

  if (loading) return <div className="empty">Finding people with good taste…</div>;

  return (
    <>
      <div className="h1">Discover</div>
      <p className="sub">Lists from people you don't follow yet, and everyone you do.</p>
      {lists.map((l) => (
        <ListCard
          key={l.id}
          list={l}
          me={me}
          checkins={checkins}
          onToggleCheckin={toggleCheckin}
          headAction={
            <button
              className={`btn ${followees.has(l.owner_id) ? 'soft' : ''}`}
              onClick={() => toggleFollow(l.owner_id)}
            >
              {followees.has(l.owner_id) ? 'Following' : 'Follow'}
            </button>
          }
        />
      ))}
    </>
  );
}
