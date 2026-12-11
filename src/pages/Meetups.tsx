import React, { useContext, useEffect, useState } from 'react';
import { ProfileCtx } from '../App';
import { supabase } from '../supabase';
import type { Meetup } from '../types';
import Avatar from '../Avatar';
import { pushSupported, pushEnabled, subscribeToPush } from '../push';

export default function Meetups() {
  const me = useContext(ProfileCtx);
  const [meetups, setMeetups] = useState<Meetup[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [spot, setSpot] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [notifying, setNotifying] = useState<boolean | null>(null);

  useEffect(() => {
    if (pushSupported()) pushEnabled().then(setNotifying);
  }, []);

  async function enableNotifications() {
    if (!me) return;
    const res = await subscribeToPush(me.id);
    setNotifying(res === 'ok');
  }

  async function refresh() {
    const { data } = await supabase
      .from('meetups')
      .select('*,creator:profiles!meetups_creator_id_fkey(*),rsvps:meetup_rsvps(profile_id,status,profile:profiles(*))')
      .order('planned_on', { ascending: true, nullsFirst: false });
    setMeetups((data as any[]) || []);
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!me || !title.trim()) return;
    const { data } = await supabase.from('meetups').insert({
      creator_id: me.id,
      title: title.trim(),
      spot_name: spot.trim() || null,
      planned_on: date || null,
      note: note.trim() || null,
    }).select('id').single();
    if (data?.id) {
      supabase.functions.invoke('send-push', { body: { meetup_id: data.id } }).then(() => {}).catch(() => {});
    }
    setTitle(''); setSpot(''); setDate(''); setNote('');
    setShowForm(false);
    refresh();
  }

  async function rsvp(m: Meetup, inOrOut: boolean) {
    if (!me) return;
    if (inOrOut) {
      await supabase.from('meetup_rsvps').upsert({ meetup_id: m.id, profile_id: me.id, status: 'in' });
    } else {
      await supabase.from('meetup_rsvps').delete().eq('meetup_id', m.id).eq('profile_id', me.id);
    }
    refresh();
  }

  if (loading) return <div className="empty">Loading meetups…</div>;

  return (
    <>
      <div className="h1">Meetups</div>
      <p className="sub">Pick a spot off a list, pick a night, get the crew in.</p>
      <button className="btn block" onClick={() => setShowForm((s) => !s)}>
        {showForm ? 'Cancel' : 'Plan a meetup'}
      </button>
      {notifying === false && (
        <button className="btn soft block" style={{ marginTop: 8 }} onClick={enableNotifications}>
          Notify me when someone plans a meetup
        </button>
      )}
      {showForm && (
        <form className="card" style={{ padding: 16 }} onSubmit={create}>
          <div className="field"><label>What are we calling it</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Saturday cocktails" /></div>
          <div className="field"><label>Spot</label>
            <input value={spot} onChange={(e) => setSpot(e.target.value)} placeholder="Canon" /></div>
          <div className="field"><label>Night</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div className="field"><label>Note</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Walk-in, go early" /></div>
          <button className="btn block">Create meetup</button>
        </form>
      )}
      {meetups.length === 0 && !showForm && (
        <div className="empty">Nothing planned yet. Start one and the people who follow you can RSVP.</div>
      )}
      {meetups.map((m) => {
        const going = (m.rsvps || []).filter((r) => r.status === 'in');
        const imIn = going.some((r) => r.profile_id === me?.id);
        return (
          <article className="card" key={m.id} style={{ padding: 16 }}>
            <div className="head" style={{ padding: 0, marginBottom: 10 }}>
              {m.creator && <Avatar profile={m.creator} />}
              <div className="who">
                <div className="name">{m.title}</div>
                <div className="sub" style={{ margin: 0 }}>
                  {[m.spot_name, m.planned_on ? new Date(m.planned_on + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : 'night TBD'].filter(Boolean).join(' · ')}
                </div>
              </div>
              <span className="badge dark" style={{ position: 'static' }}>{going.length} in</span>
            </div>
            {m.note && <p className="sub" style={{ margin: '0 0 10px' }}>{m.note}</p>}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex' }}>
                {going.map((r) => r.profile && (
                  <span key={r.profile_id} style={{ marginLeft: -8, border: '2px solid #fff', borderRadius: '50%' }}>
                    <Avatar profile={r.profile} size="sm" />
                  </span>
                ))}
              </div>
              <div style={{ flex: 1 }} />
              <button className={`btn ${imIn ? 'soft' : ''}`} onClick={() => rsvp(m, !imIn)}>
                {imIn ? "You're in" : "I'm in"}
              </button>
            </div>
          </article>
        );
      })}
    </>
  );
}
