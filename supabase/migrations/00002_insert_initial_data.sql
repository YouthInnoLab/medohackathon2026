-- Insert attribute types
INSERT INTO attributes (name, description, icon) VALUES
  ('Intellect', 'Gained from learning, reading, and study habits', '🧠'),
  ('Strength', 'Gained from exercise, sports, and physical activities', '💪'),
  ('Spirit', 'Gained from meditation, journaling, and reflection', '✨'),
  ('Creativity', 'Gained from art, music, and creative pursuits', '🎨');

-- Insert inventory items (avatar customizations)
INSERT INTO inventory_items (name, description, item_type, unlock_level, is_rare) VALUES
  ('Basic Cloak', 'A simple traveler''s cloak', 'avatar', 1, false),
  ('Leather Armor', 'Sturdy leather protection', 'avatar', 2, false),
  ('Mystic Robe', 'Robes imbued with wisdom', 'avatar', 3, false),
  ('Knight''s Helm', 'A noble warrior''s helmet', 'avatar', 4, false),
  ('Dragon Scale Armor', 'Legendary armor from ancient dragons', 'avatar', 5, true),
  ('Sage''s Staff', 'A staff of great knowledge', 'avatar', 6, false),
  ('Phoenix Wings', 'Wings that grant rebirth', 'avatar', 10, true),
  ('Crown of Champions', 'Worn by the greatest heroes', 'avatar', 15, true);

-- Insert map regions
INSERT INTO inventory_items (name, description, item_type, unlock_level, is_rare) VALUES
  ('Starter Village', 'Where every journey begins', 'map', 1, false),
  ('Whispering Woods', 'A forest of ancient secrets', 'map', 5, false),
  ('Crystal Caverns', 'Glittering underground realm', 'map', 10, false),
  ('Sky Citadel', 'A fortress among the clouds', 'map', 15, true),
  ('Dragon''s Peak', 'The ultimate challenge awaits', 'map', 20, true);

-- Insert particle effects
INSERT INTO inventory_items (name, description, item_type, unlock_level, is_rare) VALUES
  ('Sparkle Trail', 'Leave sparkles in your wake', 'effect', 10, false),
  ('Flame Aura', 'Surrounded by dancing flames', 'effect', 20, true),
  ('Cosmic Burst', 'Stars explode around you', 'effect', 30, true);

-- Insert achievement badges
INSERT INTO inventory_items (name, description, item_type, unlock_level, is_rare) VALUES
  ('First Steps', 'Complete your first quest', 'badge', 1, false),
  ('Week Warrior', 'Maintain a 7-day streak', 'badge', 1, false),
  ('Boss Slayer', 'Defeat your first Boss Battle', 'badge', 1, true),
  ('Guild Master', 'Create or lead a guild', 'badge', 1, false),
  ('Century Club', 'Reach level 100', 'badge', 100, true);