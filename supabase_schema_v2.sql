-- VarRisse V2 Schema
-- Supabase SQL Editor'e yapıştır ve RUN et

-- =============================================
-- PROFILES (Supabase Auth ile bağlı)
-- =============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  bio TEXT DEFAULT '',
  avatar_config JSONB DEFAULT '{}',
  avatar_url TEXT DEFAULT '',
  birth_date DATE,
  coins INTEGER DEFAULT 500,
  diamonds INTEGER DEFAULT 10,
  current_room_id UUID,
  is_online BOOLEAN DEFAULT false,
  is_admin BOOLEAN DEFAULT false,
  instagram TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ROOMS
-- =============================================
CREATE TABLE IF NOT EXISTS rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  player_count INTEGER DEFAULT 0,
  max_players INTEGER DEFAULT 20,
  bg_theme TEXT DEFAULT 'purple_lounge',
  is_private BOOLEAN DEFAULT false,
  owner_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ROOM PLAYERS (online presence)
-- =============================================
CREATE TABLE IF NOT EXISTS room_players (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  x FLOAT DEFAULT 50,
  y FLOAT DEFAULT 70,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, room_id)
);

-- =============================================
-- MESSAGES
-- =============================================
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  content TEXT NOT NULL,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ITEMS (pazar itemleri)
-- =============================================
CREATE TABLE IF NOT EXISTS items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL, -- 'hair','top','bottom','accessory','bg_effect'
  rarity TEXT DEFAULT 'common', -- common, rare, epic, legendary
  price_coins INTEGER DEFAULT 0,
  price_diamonds INTEGER DEFAULT 0,
  image_url TEXT DEFAULT '',
  config_key TEXT NOT NULL, -- avatar config'deki key
  config_value TEXT NOT NULL, -- avatar config'deki value
  color TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- USER INVENTORY
-- =============================================
CREATE TABLE IF NOT EXISTS inventory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  purchased_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, item_id)
);

-- =============================================
-- IDEAS (kullanıcı item önerileri)
-- =============================================
CREATE TABLE IF NOT EXISTS ideas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  status TEXT DEFAULT 'pending', -- pending, approved, rejected
  votes INTEGER DEFAULT 0,
  admin_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- =============================================
-- IDEA VOTES
-- =============================================
CREATE TABLE IF NOT EXISTS idea_votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  idea_id UUID REFERENCES ideas(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE(idea_id, user_id)
);

-- =============================================
-- TRANSACTIONS
-- =============================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'purchase','reward','admin_grant'
  item_id UUID REFERENCES items(id) ON DELETE SET NULL,
  coins_delta INTEGER DEFAULT 0,
  diamonds_delta INTEGER DEFAULT 0,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- REALTIME
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE room_players;
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;

-- =============================================
-- RLS POLİCİES
-- =============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE idea_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Public read profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Rooms
CREATE POLICY "Public read rooms" ON rooms FOR SELECT USING (true);
CREATE POLICY "Auth insert rooms" ON rooms FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner update rooms" ON rooms FOR UPDATE USING (auth.uid() = owner_id);

-- Room players
CREATE POLICY "Public read room_players" ON room_players FOR SELECT USING (true);
CREATE POLICY "Auth insert room_players" ON room_players FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Auth update room_players" ON room_players FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Auth delete room_players" ON room_players FOR DELETE USING (auth.uid() = user_id);

-- Messages
CREATE POLICY "Public read messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Auth insert messages" ON messages FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Items
CREATE POLICY "Public read items" ON items FOR SELECT USING (true);

-- Inventory
CREATE POLICY "Users read own inventory" ON inventory FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own inventory" ON inventory FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Ideas
CREATE POLICY "Public read ideas" ON ideas FOR SELECT USING (true);
CREATE POLICY "Auth insert ideas" ON ideas FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Auth update own ideas" ON ideas FOR UPDATE USING (auth.uid() = user_id);

-- Idea votes
CREATE POLICY "Public read votes" ON idea_votes FOR SELECT USING (true);
CREATE POLICY "Auth vote" ON idea_votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Auth delete vote" ON idea_votes FOR DELETE USING (auth.uid() = user_id);

-- Transactions
CREATE POLICY "Users read own transactions" ON transactions FOR SELECT USING (auth.uid() = user_id);

-- =============================================
-- TRIGGER: yeni kullanıcı profil oluştur
-- =============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, display_name, birth_date, avatar_config)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'username',
    (NEW.raw_user_meta_data->>'birth_date')::DATE,
    '{"skinColor":"#F4C5A0","hairStyle":"long","hairColor":"#3D1F00","topStyle":"tshirt","topColor":"#7C3AED","bottomStyle":"pants","bottomColor":"#1E40AF","eyeColor":"#3D1F00","accessory":"none"}'::JSONB
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============================================
-- TRIGGER: oda oyuncu sayısı
-- =============================================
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

CREATE TRIGGER room_player_count_trigger
AFTER INSERT OR DELETE ON room_players
FOR EACH ROW EXECUTE FUNCTION update_room_player_count();

-- =============================================
-- STARTER ROOMS
-- =============================================
INSERT INTO rooms (name, description, bg_theme, max_players) VALUES
  ('Mor Lounge', 'Rahat bir sohbet odası 💜', 'purple_lounge', 20),
  ('Plaj Partisi', 'Güneş, kum ve eğlence 🏖️', 'beach', 15),
  ('Gizemli Orman', 'Doğanın kalbinde buluş 🌲', 'forest', 15),
  ('Gece Şehri', 'Işıkların altında sohbet 🌆', 'city', 20),
  ('VarRisse Kafe', 'Bir kahve içerken sohbet ☕', 'cafe', 10);

-- =============================================
-- STARTER ITEMS
-- =============================================
INSERT INTO items (name, description, category, rarity, price_coins, price_diamonds, config_key, config_value, color) VALUES
  -- Saçlar
  ('Uzun Saç', 'Klasik uzun saç', 'hair', 'common', 0, 0, 'hairStyle', 'long', '#3D1F00'),
  ('Kısa Saç', 'Şık kısa kesim', 'hair', 'common', 100, 0, 'hairStyle', 'short', '#1A1A1A'),
  ('Topuz', 'Zarif topuz', 'hair', 'common', 150, 0, 'hairStyle', 'bun', '#8B4513'),
  ('At Kuyruğu', 'Enerjik at kuyruğu', 'hair', 'rare', 200, 0, 'hairStyle', 'ponytail', '#DAA520'),
  ('Diken Saç', 'Asi diken saç', 'hair', 'rare', 300, 0, 'hairStyle', 'spiky', '#1A1A1A'),
  -- Üstler
  ('Mor T-Shirt', 'Temel mor tişört', 'top', 'common', 0, 0, 'topStyle', 'tshirt', '#7C3AED'),
  ('Kırmızı Hoodie', 'Sıcak hoodie', 'top', 'common', 200, 0, 'topStyle', 'hoodie', '#DC2626'),
  ('Pembe Elbise', 'Zarif pembe elbise', 'top', 'rare', 400, 0, 'topStyle', 'dress', '#DB2777'),
  ('Mavi Crop', 'Trend crop top', 'top', 'rare', 350, 0, 'topStyle', 'crop', '#2563EB'),
  -- Altlar
  ('Mavi Pantolon', 'Klasik pantolon', 'bottom', 'common', 0, 0, 'bottomStyle', 'pants', '#1E40AF'),
  ('Pembe Etek', 'Şık etek', 'bottom', 'common', 150, 0, 'bottomStyle', 'skirt', '#DB2777'),
  ('Siyah Jean', 'Slim fit jean', 'bottom', 'rare', 300, 0, 'bottomStyle', 'jeans', '#1F2937'),
  ('Şort', 'Yaz şortu', 'bottom', 'common', 100, 0, 'bottomStyle', 'shorts', '#7C3AED'),
  -- Aksesuarlar
  ('Altın Taç', 'Kraliçe tacı ✨', 'accessory', 'legendary', 0, 50, 'accessory', 'crown', '#FFD700'),
  ('Gözlük', 'Akıllı gözlük', 'accessory', 'rare', 500, 0, 'accessory', 'glasses', '#555'),
  ('Şapka', 'Cool şapka', 'accessory', 'common', 200, 0, 'accessory', 'hat', '#222'),
  ('Fiyonk', 'Sevimli fiyonk 🎀', 'accessory', 'rare', 300, 0, 'accessory', 'bow', '#FF69B4');

-- koftetor admin yap (kayıt olduktan sonra çalıştır)
-- UPDATE profiles SET is_admin = true WHERE username = 'koftetor';
