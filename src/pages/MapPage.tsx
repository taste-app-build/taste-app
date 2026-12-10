import { useContext, useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ProfileCtx } from '../App';
import type { ListRow, Profile } from '../types';
import { loadLists } from '../data';

const SEATTLE: [number, number] = [-122.3321, 47.6205];

export default function MapPage() {
  const me = useContext(ProfileCtx);
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [lists, setLists] = useState<ListRow[]>([]);
  const [owners, setOwners] = useState<Profile[]>([]);
  const [active, setActive] = useState<string>('all');

  useEffect(() => {
    loadLists().then((ls) => {
      setLists(ls);
      const map = new Map<string, Profile>();
      ls.forEach((l) => { if (l.owner) map.set(l.owner.id, l.owner); });
      setOwners([...map.values()]);
    });
  }, []);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    mapRef.current = new maplibregl.Map({
      container: ref.current,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
      center: SEATTLE,
      zoom: 11.2,
      attributionControl: { compact: true },
    });
    mapRef.current.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !lists.length) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    lists
      .filter((l) => active === 'all' || l.owner_id === active)
      .forEach((l) => {
        (l.items || []).forEach((item) => {
          if (item.lat == null || item.lng == null) return;
          const el = document.createElement('div');
          el.className = 'mappoint';
          el.style.background = l.owner?.avatar_color || '#2f7d67';
          const popup = new maplibregl.Popup({ offset: 18, closeButton: false }).setHTML(
            `<b>${item.name}</b><br/><span style="color:#8a7f74;font-size:12px">${item.neighborhood || ''} · ${l.owner?.display_name || ''}'s ${l.title}</span>`
          );
          markersRef.current.push(
            new maplibregl.Marker({ element: el }).setLngLat([item.lng, item.lat]).setPopup(popup).addTo(map)
          );
        });
      });
  }, [lists, active]);

  return (
    <>
      <div className="h1">Map</div>
      <p className="sub">Every spot from every list, pinned by person.</p>
      <div className="chips">
        <button className={`chip${active === 'all' ? ' on' : ''}`} onClick={() => setActive('all')}>Everyone</button>
        {me && (
          <button className={`chip${active === me.id ? ' on' : ''}`} onClick={() => setActive(me.id)}>Mine</button>
        )}
        {owners.filter((o) => o.id !== me?.id).map((o) => (
          <button key={o.id} className={`chip${active === o.id ? ' on' : ''}`} onClick={() => setActive(o.id)}>
            {o.display_name.split(' ')[0]}{o.is_sample ? ' (sample)' : ''}
          </button>
        ))}
      </div>
      <div className="mapwrap"><div ref={ref} style={{ position: 'absolute', inset: 0 }} /></div>
    </>
  );
}
