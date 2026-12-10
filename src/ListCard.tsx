import React from 'react';
import type { Item, ListRow, Profile } from './types';
import Avatar from './Avatar';
import { categoryIcon, CheckIcon } from './icons';
import { triedPct } from './data';
import { asset } from './asset';

type Props = {
  list: ListRow;
  me: Profile | null;
  checkins: { item_id: string; user_id: string }[];
  onToggleCheckin: (item: Item, checked: boolean) => void;
  headAction?: React.ReactNode;
};

export default function ListCard({ list, me, checkins, onToggleCheckin, headAction }: Props) {
  const items = [...(list.items || [])].sort((a, b) => a.position - b.position);
  const pct = triedPct(items.map((i) => i.id), checkins);
  const mine = new Set(checkins.filter((c) => c.user_id === me?.id).map((c) => c.item_id));
  const owner = list.owner;

  return (
    <article className="card">
      {owner && (
        <div className="head">
          <Avatar profile={owner} />
          <div className="who">
            <div className="name">
              {owner.display_name}
              {owner.is_sample && <span className="pill">Sample</span>}
            </div>
            <div className="sub" style={{ margin: 0 }}>{owner.home_city || 'Seattle'}</div>
          </div>
          {headAction}
        </div>
      )}
      {list.cover && (
        <div className="cover">
          <img src={asset(list.cover)} alt="" loading="lazy" />
          <span className="badge">{pct}% tried</span>
          <div className="overlay">
            <h3>{list.title}</h3>
            <div className="meta">{items.length} spots{list.note ? ` · ${list.note}` : ''}</div>
          </div>
        </div>
      )}
      <div style={{ padding: '6px 0 8px' }}>
        {items.map((item) => (
          <div className="spot" key={item.id}>
            <span className="pin">{categoryIcon(list.category)}</span>
            <div className="info">
              <div className="n">{item.name}</div>
              <div className="d">{[item.neighborhood, item.note].filter(Boolean).join(' · ')}</div>
            </div>
            <button
              className={`checkdot${mine.has(item.id) ? ' on' : ''}`}
              aria-label={mine.has(item.id) ? `Uncheck ${item.name}` : `Check in at ${item.name}`}
              onClick={() => onToggleCheckin(item, !mine.has(item.id))}
            >
              <CheckIcon />
            </button>
          </div>
        ))}
      </div>
    </article>
  );
}
