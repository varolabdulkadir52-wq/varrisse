-- VarRisse Supabase Schema
-- supabase.com > SQL Editor'e yapıştır ve çalıştır

-- Rooms tablosu
CREATE TABLE IF NOT EXISTS rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  player_count INTEGER DEFAULT 0,
  max_players INTEGER DEFAULT 20,
  bg_theme TEXT DEFAULT 'purple_lounge',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Players tablosu
CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  avatar JSONB DEFAULT '{}',
  x FLOAT DEFAULT 50,
  y FLOAT DEFAULT 70,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages tablosu
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id TEXT NOT NULL,
  username TEXT NOT NULL,
  content TEXT NOT NULL,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Realtime enable
ALTER PUBLICATION supabase_realtime ADD TABLE players;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;

-- RLS (Row Level Security) - Public read/write for game
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read rooms" ON rooms FOR SELECT USING (true);
CREATE POLICY "Public read players" ON players FOR SELECT USING (true);
CREATE POLICY "Public insert players" ON players FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update players" ON players FOR UPDATE USING (true);
CREATE POLICY "Public delete players" ON players FOR DELETE USING (true);
CREATE POLICY "Public read messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Public insert messages" ON messages FOR INSERT WITH CHECK (true);

-- Starter rooms
INSERT INTO rooms (name, description, bg_theme, max_players) VALUES
  ('Mor Lounge', 'Rahat bir sohbet odası 💜', 'purple_lounge', 20),
  ('Plaj Partisi', 'Güneş, kum ve eğlence 🏖️', 'beach', 15),
  ('Gizemli Orman', 'Doğanın kalbinde buluş 🌲', 'forest', 15),
  ('Gece Şehri', 'Işıkların altında sohbet 🌆', 'city', 20),
  ('VarRisse Kafe', 'Bir kahve içerken sohbet ☕', 'cafe', 10);

-- Auto player count update
CREATE OR REPLACE FUNCTION update_room_player_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE rooms SET player_count = player_count + 1 WHERE id = NEW.room_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE rooms SET player_count = GREATEST(player_count - 1, 0) WHERE id = OLD.room_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER player_count_trigger
AFTER INSERT OR DELETE ON players
FOR EACH ROW EXECUTE FUNCTION update_room_player_count();

-- Auto delete old messages (keep last 500 per room)
CREATE OR REPLACE FUNCTION trim_messages()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM messages
  WHERE id IN (
    SELECT id FROM messages
    WHERE room_id = NEW.room_id
    ORDER BY created_at DESC
    OFFSET 500
  );
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trim_messages_trigger
AFTER INSERT ON messages
FOR EACH ROW EXECUTE FUNCTION trim_messages();
