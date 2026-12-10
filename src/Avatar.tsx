import type { Profile } from './types';
import { initialOf } from './types';

export default function Avatar({ profile, size }: { profile: Pick<Profile, 'display_name' | 'avatar_color'>; size?: 'sm' | 'lg' }) {
  return (
    <span className={`avatar${size ? ' ' + size : ''}`} style={{ background: profile.avatar_color }}>
      {initialOf(profile.display_name)}
    </span>
  );
}
