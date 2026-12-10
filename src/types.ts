export type Profile = {
  id: string;
  user_id: string | null;
  handle: string;
  display_name: string;
  home_city: string | null;
  avatar_color: string;
  is_sample: boolean;
};

export type Item = {
  id: string;
  list_id: string;
  position: number;
  name: string;
  neighborhood: string | null;
  note: string | null;
  lat: number | null;
  lng: number | null;
};

export type ListRow = {
  id: string;
  owner_id: string;
  title: string;
  category: string;
  cover: string | null;
  note: string | null;
  created_at: string;
  owner?: Profile;
  items?: Item[];
};

export type Meetup = {
  id: string;
  creator_id: string;
  title: string;
  spot_name: string | null;
  planned_on: string | null;
  note: string | null;
  created_at: string;
  creator?: Profile;
  rsvps?: { profile_id: string; status: string; profile?: Profile }[];
};

export const CATEGORY_LABELS: Record<string, string> = {
  matcha: 'Matcha',
  mexican: 'Mexican',
  coffee: 'Coffee',
  cocktails: 'Cocktails',
  datenight: 'Date night',
  food: 'Food',
  other: 'Other',
};

export function initialOf(name: string) {
  return (name || '?').trim().charAt(0).toUpperCase() || '?';
}
