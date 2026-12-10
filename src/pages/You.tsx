import React, { useContext, useEffect, useState } from 'react';
import { ProfileCtx } from '../App';
import { supabase } from '../supabase';
import type { ListRow } from '../types';
import { CATEGORY_LABELS } from '../types';
import { loadLists } from '../data';
import Avatar from '../Avatar';
import { asset } from '../asset';

const COVERS: Record<string, string> = {
  matcha: 'covers/cat-matcha.jpg',
  mexican: 'covers/cat-tacos.jpg',
  coffee: 'covers/cat-coffee.jpg',
  cocktails: 'covers/cat-drinks.jpg',
  datenight: 'covers/cat-dinner.jpg',
  food: 'covers/cat-ramen.jpg',
  other: 'covers/cat-wine.jpg',
};

export default function You({ onProfile }: { onProfile: (p: any) => void }) {
  const me = useContext(ProfileCtx);
  const [lists, setLists] = useState<ListRow[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('food');
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemHood, setItemHood] = useState('');
  const [itemNote, setItemNote] = useState('');
  const [feedback, setFeedback] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState('');

  async function refresh() {
    if (!me) return;
    const ls = await loadLists();
    setLists(ls.filter((l) => l.owner_id === me.id));
  }
  useEffect(() => { refresh(); }, [me?.id]);

  async function createList(e: React.FormEvent) {
    e.preventDefault();
    if (!me || !title.trim()) return;
    await supabase.from('lists').insert({
      owner_id: me.id,
      title: title.trim(),
      category,
      cover: COVERS[category] || COVERS.other,
    });
    setTitle('');
    refresh();
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!addingTo || !itemName.trim()) return;
    const list = lists.find((l) => l.id === addingTo);
    const nextPos = (list?.items?.length || 0) + 1;
    await supabase.from('list_items').insert({
      list_id: addingTo,
      position: nextPos,
      name: itemName.trim(),
      neighborhood: itemHood.trim() || null,
      note: itemNote.trim() || null,
    });
    setItemName(''); setItemHood(''); setItemNote('');
    setAddingTo(null);
    refresh();
  }

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    if (!me || !name.trim()) return;
    const { data } = await supabase.from('profiles').update({ display_name: name.trim() }).eq('id', me.id).select().single();
    if (data) onProfile(data);
    setEditingName(false);
  }

  async function sendFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!me || !feedback.trim()) return;
    await supabase.from('feedback').insert({ profile_id: me.id, body: feedback.trim() });
    setFeedback('');
    setFeedbackSent(true);
    setTimeout(() => setFeedbackSent(false), 3000);
  }

  if (!me) return <div className="empty">Loading…</div>;

  return (
    <>
      <div className="card" style={{ padding: 20, textAlign: 'center' }}>
        <Avatar profile={me} size="lg" />
        {editingName ? (
          <form onSubmit={saveName} style={{ marginTop: 10 }}>
            <div className="field"><input autoFocus value={name} onChange={(e) => setName(e.target.value)} /></div>
            <button className="btn">Save</button>{' '}
            <button type="button" className="btn ghost" onClick={() => setEditingName(false)}>Cancel</button>
          </form>
        ) : (
          <>
            <div className="h1" style={{ margin: '10px 0 0' }}>{me.display_name}</div>
            <div className="sub">@{me.handle} · {me.home_city || 'Seattle'}</div>
            <button className="btn soft" onClick={() => { setName(me.display_name); setEditingName(true); }}>Edit name</button>
          </>
        )}
      </div>

      <div className="h1">Your lists</div>
      <div className="card" style={{ padding: '4px 16px 16px' }}>
        {lists.map((l) => (
          <div key={l.id}>
            <div className="listrow">
              {l.cover && <img src={asset(l.cover)} alt="" />}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{l.title}</div>
                <div className="sub" style={{ margin: 0 }}>{l.items?.length || 0} spots · {CATEGORY_LABELS[l.category] || l.category}</div>
              </div>
              <button className="btn ghost" onClick={() => setAddingTo(addingTo === l.id ? null : l.id)}>+ Spot</button>
            </div>
            {addingTo === l.id && (
              <form onSubmit={addItem} style={{ padding: '4px 0 12px' }}>
                <div className="field"><input required placeholder="Spot name" value={itemName} onChange={(e) => setItemName(e.target.value)} /></div>
                <div className="field"><input placeholder="Neighborhood" value={itemHood} onChange={(e) => setItemHood(e.target.value)} /></div>
                <div className="field"><input placeholder="One-line note" value={itemNote} onChange={(e) => setItemNote(e.target.value)} /></div>
                <button className="btn block">Add spot</button>
              </form>
            )}
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div style={{ fontWeight: 800, marginBottom: 4 }}>New list</div>
        <form onSubmit={createList}>
          <div className="field"><input required placeholder="List title (e.g. Ramen after 10)" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="field">
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <button className="btn block">Create list</button>
        </form>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div style={{ fontWeight: 800, marginBottom: 4 }}>Feedback</div>
        <p className="sub">Goes straight to the person building this.</p>
        {feedbackSent ? (
          <p style={{ color: 'var(--accent)', fontWeight: 700 }}>Sent. Thank you.</p>
        ) : (
          <form onSubmit={sendFeedback}>
            <div className="field"><textarea required placeholder="What's confusing, missing, or ugly?" value={feedback} onChange={(e) => setFeedback(e.target.value)} /></div>
            <button className="btn block">Send feedback</button>
          </form>
        )}
      </div>

      <button className="btn ghost block" style={{ marginTop: 16 }} onClick={() => supabase.auth.signOut()}>
        Sign out
      </button>
    </>
  );
}
