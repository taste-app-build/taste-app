-- taste. seed: starter lists (copied to each new user on first login) + sample people
-- Coordinates are neighborhood-approximate, Seattle area.

-- starter lists (Karlton's original five, from the prototype)
insert into starter_lists (id, title, category, cover, note, position) values
  ('11111111-1111-4111-8111-111111111101', 'Matcha spots', 'matcha', '/covers/cat-matcha.jpg', 'Ceremonial-grade hunts around Seattle.', 1),
  ('11111111-1111-4111-8111-111111111102', 'Mexican favorites', 'mexican', '/covers/cat-tacos.jpg', 'Trompos, asada and fine-dining Mexican.', 2),
  ('11111111-1111-4111-8111-111111111103', 'Coffee', 'coffee', '/covers/cat-coffee.jpg', 'Where the shots are worth the line.', 3),
  ('11111111-1111-4111-8111-111111111104', 'Cocktail bars', 'cocktails', '/covers/cat-drinks.jpg', 'Bitters, classics and candlelight.', 4),
  ('11111111-1111-4111-8111-111111111105', 'Date night', 'datenight', '/covers/cat-dinner.jpg', 'Rooms that do the work for you.', 5);

insert into starter_items (starter_list_id, position, name, neighborhood, note, lat, lng) values
  ('11111111-1111-4111-8111-111111111101', 1, 'Taz Matcha & Bar', 'Belltown', 'matcha sourced from Japan; hojicha and caneles too', 47.6136, -122.3440),
  ('11111111-1111-4111-8111-111111111101', 2, 'Atulea', 'Capitol Hill + Phinney Ridge', 'strawberry matcha with housemade puree', 47.6232, -122.3170),
  ('11111111-1111-4111-8111-111111111101', 3, 'Matcha Magic', 'Bellevue', 'on Eater Seattle''s matcha list', 47.6101, -122.2015),
  ('11111111-1111-4111-8111-111111111102', 1, 'Tacos Chukis', 'Capitol Hill', 'adobada shaved off the trompo', 47.6234, -122.3123),
  ('11111111-1111-4111-8111-111111111102', 2, 'Carmelo''s Tacos', 'Hillman City', 'mesquite-grilled carne asada', 47.5494, -122.2878),
  ('11111111-1111-4111-8111-111111111102', 3, 'Pancita', 'Ravenna', 'traditional Mexican technique, fine-dining touch', 47.6689, -122.2940),
  ('11111111-1111-4111-8111-111111111103', 1, 'Espresso Vivace', 'Capitol Hill', 'the espresso institution', 47.6238, -122.3200),
  ('11111111-1111-4111-8111-111111111103', 2, 'Lighthouse Roasters', 'Fremont', 'roasting since 1993', 47.6500, -122.3500),
  ('11111111-1111-4111-8111-111111111103', 3, 'Analog Coffee', 'Capitol Hill', 'standing room, great shots', 47.6260, -122.3160),
  ('11111111-1111-4111-8111-111111111104', 1, 'Canon', 'Capitol Hill', 'the whiskey-and-bitters landmark', 47.6199, -122.3158),
  ('11111111-1111-4111-8111-111111111104', 2, 'Zig Zag Café', 'Downtown', 'the classics, by the market', 47.6097, -122.3410),
  ('11111111-1111-4111-8111-111111111104', 3, 'Roquette', 'Belltown', 'Seattle Met''s 2025 cocktail bar of the year', 47.6146, -122.3454),
  ('11111111-1111-4111-8111-111111111105', 1, 'Spinasse', 'Capitol Hill', 'Piedmont pasta, candlelit', 47.6213, -122.3186),
  ('11111111-1111-4111-8111-111111111105', 2, 'Canlis', 'Queen Anne', 'the special-occasion classic', 47.6433, -122.3470),
  ('11111111-1111-4111-8111-111111111105', 3, 'The Pink Door', 'Pike Place', 'Italian-American behind an unmarked door', 47.6101, -122.3425);

-- sample people (clearly flagged is_sample; no auth users behind them)
insert into profiles (id, user_id, handle, display_name, home_city, avatar_color, is_sample) values
  ('00000000-0000-4000-8000-0000000000a1', null, 'maya', 'Maya Chen', 'Seattle', '#b35c44', true),
  ('00000000-0000-4000-8000-0000000000a2', null, 'ben', 'Ben Okafor', 'Seattle', '#31572c', true),
  ('00000000-0000-4000-8000-0000000000a3', null, 'priya', 'Priya Raman', 'Seattle', '#6a4c93', true);

insert into lists (id, owner_id, title, category, cover, note) values
  ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-0000000000a1', 'Late-night tacos', 'mexican', '/covers/cat-tacos.jpg', 'Chases tacos, natural wine, and anything open after 10 pm.'),
  ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-0000000000a2', 'Coffee worth the line', 'coffee', '/covers/cat-coffee.jpg', 'Only places I would wait for.'),
  ('00000000-0000-4000-8000-0000000000b3', '00000000-0000-4000-8000-0000000000a3', 'Date-night rooms', 'datenight', '/covers/cat-dinner.jpg', 'Low light, long dinners.');

insert into list_items (list_id, position, name, neighborhood, note, lat, lng) values
  ('00000000-0000-4000-8000-0000000000b1', 1, 'Tacos Chukis', 'Capitol Hill', 'adobada shaved off the trompo', 47.6234, -122.3123),
  ('00000000-0000-4000-8000-0000000000b1', 2, 'Carmelo''s Tacos', 'Hillman City', 'mesquite-grilled carne asada', 47.5494, -122.2878),
  ('00000000-0000-4000-8000-0000000000b1', 3, 'El Camión', 'Ballard', 'the truck, not the restaurant', 47.6679, -122.3845),
  ('00000000-0000-4000-8000-0000000000b2', 1, 'Espresso Vivace', 'Capitol Hill', 'the espresso institution', 47.6238, -122.3200),
  ('00000000-0000-4000-8000-0000000000b2', 2, 'Lighthouse Roasters', 'Fremont', 'roasting since 1993', 47.6500, -122.3500),
  ('00000000-0000-4000-8000-0000000000b2', 3, 'Analog Coffee', 'Capitol Hill', 'standing room, great shots', 47.6260, -122.3160),
  ('00000000-0000-4000-8000-0000000000b3', 1, 'Spinasse', 'Capitol Hill', 'Piedmont pasta, candlelit', 47.6213, -122.3186),
  ('00000000-0000-4000-8000-0000000000b3', 2, 'Canlis', 'Queen Anne', 'the special-occasion classic', 47.6433, -122.3470),
  ('00000000-0000-4000-8000-0000000000b3', 3, 'The Pink Door', 'Pike Place', 'Italian-American behind an unmarked door', 47.6101, -122.3425);

-- sample check-ins so tried-percentages have signal on day one
insert into checkins (user_id, item_id)
select '00000000-0000-4000-8000-0000000000a1', id from list_items
 where name in ('Tacos Chukis', 'Carmelo''s Tacos') and list_id = '00000000-0000-4000-8000-0000000000b1';
insert into checkins (user_id, item_id)
select '00000000-0000-4000-8000-0000000000a2', id from list_items
 where list_id = '00000000-0000-4000-8000-0000000000b2' and position <= 2;
