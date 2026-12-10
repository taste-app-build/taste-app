import React, { useState } from 'react';
import { supabase } from '../supabase';
import { appUrl } from '../asset';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: appUrl() },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <div className="shell">
      <div className="page" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 24 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div className="brand" style={{ fontSize: 44 }}>taste<em>.</em></div>
          <div className="sub" style={{ marginTop: 6 }}>Follow people, not feeds.</div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          {sent ? (
            <>
              <div className="h1" style={{ marginTop: 0 }}>Check your email</div>
              <p className="sub">We sent a sign-in link to <b>{email}</b>. Open it on this device and you're in.</p>
            </>
          ) : (
            <form onSubmit={sendLink}>
              <div className="h1" style={{ marginTop: 0 }}>Sign in</div>
              <p className="sub">No password. We email you a link.</p>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" required autoComplete="email" placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {error && <p style={{ color: '#b3392f', fontSize: 13 }}>{error}</p>}
              <button className="btn block" disabled={busy}>{busy ? 'Sending…' : 'Email me a sign-in link'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
