# 🌟 VarRisse — 2D Sosyal Sohbet Oyunu

Highrise benzeri, mobil uyumlu, tamamen online 2D sosyal oyun.

## Kurulum

### 1. Supabase Projesi Oluştur

1. [supabase.com](https://supabase.com) → "New Project" oluştur
2. Project URL ve anon key'i kopyala
3. SQL Editor'e git → `supabase_schema.sql` dosyasını yapıştır ve çalıştır
4. Realtime sekmesine git → `players` ve `messages` tablolarını enable et

### 2. .env.local Doldur

```
NEXT_PUBLIC_SUPABASE_URL=https://PROJE_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 3. Local Çalıştır

```bash
npm run dev
```

### 4. Vercel Deploy

1. GitHub'a push et
2. [vercel.com](https://vercel.com) → "Import Project"
3. Environment Variables ekle:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

## Özellikler

- 🎮 Chibi 2D SVG avatarlar (Highrise stili)
- ✏️ Tam avatar editörü (cilt, saç, kıyafet, aksesuar)
- 🏠 5 farklı tema odası
- 💬 Gerçek zamanlı sohbet (Supabase Realtime)
- 🚶 Tıklayarak hareket
- 👥 Çok oyunculu (aynı anda görünür)
- 📱 Mobil + web uyumlu

## Stack

- **Next.js 16** + TypeScript
- **Tailwind CSS**
- **Supabase** (PostgreSQL + Realtime + Auth)
- **Zustand** (state management)
- **Vercel** (deployment)
