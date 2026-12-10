import React, { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { configured, supabase } from './supabase';
import type { Profile } from './types';
import Auth from './pages/Auth';
import Feed from './pages/Feed';
import Discover from './pages/Discover';
import Meetups from './pages/Meetups';
import MapPage from './pages/MapPage';
import You from './pages/You';
import Avatar from './Avatar';
import { HomeIcon, CompassIcon, CalendarIcon, MapIcon, PersonIcon } from './icons';

export const ProfileCtx = React.createContext<Profile | null>(null);

export default function App() {
  const [session, setSession] = useState<any>(undefined);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (!configured) return;
    supabase.auth.getSession().then(({ data }: any) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e: string, s: any) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!configured || !session?.user) { setProfile(null); return; }
    (async () => {
      const { data } = await supabase.from('profiles').select('*').eq('user_id', session.user.id).maybeSingle();
      if (data) {
        setProfile(data as Profile);
        const { count } = await supabase.from('lists').select('id', { count: 'exact', head: true }).eq('owner_id', data.id);
        if (count === 0) await supabase.rpc('bootstrap_starter_lists');
      }
    })();
  }, [session?.user?.id]);

  if (!configured) {
    return (
      <div className="shell"><div className="page">
        <div className="brandrow"><span className="brand">taste<em>.</em></span></div>
        <div className="empty">Backend not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and redeploy.</div>
      </div></div>
    );
  }
  if (session === undefined) return <div className="shell"><div className="empty" style={{ paddingTop: 120 }}>Loading…</div></div>;
  if (!session) return <Auth />;

  return (
    <ProfileCtx.Provider value={profile}>
      <div className="shell">
        <div className="brandrow">
          <span className="brand">taste<em>.</em></span>
          {profile && <Avatar profile={profile} />}
        </div>
        <div className="page">
          <Routes>
            <Route path="/" element={<Feed />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/meetups" element={<Meetups />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/you" element={<You onProfile={setProfile} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <nav className="tabbar">
          <NavLink to="/" end><HomeIcon />Feed</NavLink>
          <NavLink to="/discover"><CompassIcon />Discover</NavLink>
          <NavLink to="/meetups"><CalendarIcon />Meetups</NavLink>
          <NavLink to="/map"><MapIcon />Map</NavLink>
          <NavLink to="/you"><PersonIcon />You</NavLink>
        </nav>
      </div>
    </ProfileCtx.Provider>
  );
}
