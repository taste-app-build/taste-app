import { useContext, useEffect, useState } from 'react';
import { ProfileCtx } from '../App';
import { supabase } from '../supabase';
import type { Item, ListRow, Profile } from '../types';
import { loadCheckins, loadFollows, loadLists } from '../data';
import ListCard from '../ListCard';
import Avatar from '../Avatar';

export default function Feed() {
  const me = useContext(ProfileCtx);
  const [lists, setLists] = useState<ListRow[]>([]);
  const [checkins, setCheckins] = useState<{ item_id: string; user_id: string }[]>([]);
  const [people, setPeople] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    if (!me) return;
    const [ls, cs, fs] = await Promise.all([loadLists(), loadCheckins(), loadFollows()]);
    const following = new Set(fs.filter((f) => f.follower_id === me.id).map((f) => f.followee_id));
    setCheckins(cs);
    setLists(ls.filter((l) => l.owner_id === me.id || following.has(l.owner_id)));
    const owners = new Map<string, Profile>();
    ls.forEach((l) => { if (l.owner) owners.set(l.owner.id, l.owner); });
    setPeople([...owners.values()].filter((p) => following.has(p.id)));
    setLoading(false);
  }

  useEffect(() => { refresh(); }, [me?.id]);

  async function toggleCheckin(item: Item, checked: boolean) {
    if (!me) return;
    if (checked) await supabase.from('checkins').insert({ user_id: me.id, item_id: item.id });
    else await supabase.from('checkins').delete().eq('user_id', me.id).eq('item_id', item.id);
    refresh();
  }

  if (loading) return <div className="empty">Loading your feed…</div>;

  return (
    <>
      {me && (
        <div className="rail">
          <div className="who"><span className="ring"><Avatar profile={me} /></span>You</div>
          {people.map((p) => (
            <div className="who" key={p.id}><span className="ring"><Avatar profile={p} /></span>{p.display_name.split(' ')[0]}</div>
          ))}
        </div>
      )}
      {lists.length === 0 ? (
        <div className="empty">
          Your feed is quiet. Follow people in <b>Discover</b> and their taste lists land here.
        </div>
      ) : (
        lists.map((l) => (
          <ListCard key={l.id} list={l} me={me} checkins={checkins} onToggleCheckin={toggleCheckin} />
        ))
      )}
    </>
  );
}
