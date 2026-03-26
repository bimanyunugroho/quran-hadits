
const pool = require("../config/database");
const logger = require("../config/logger");

const migrations = `
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  avatar_url TEXT,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS surahs (
  id INTEGER PRIMARY KEY,
  name_arabic VARCHAR(100) NOT NULL,
  name_latin VARCHAR(100) NOT NULL,
  name_indonesian VARCHAR(100) NOT NULL,
  revelation_type VARCHAR(20) NOT NULL,
  verses_count INTEGER NOT NULL,
  description TEXT,
  audio_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ayahs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  surah_id INTEGER REFERENCES surahs(id),
  ayah_number INTEGER NOT NULL,
  text_arabic TEXT NOT NULL,
  text_latin TEXT,
  translation_id TEXT NOT NULL,
  tafsir_short TEXT,
  tafsir_long TEXT,
  audio_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(surah_id, ayah_number)
);

CREATE TABLE IF NOT EXISTS hadith_collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  name_arabic VARCHAR(100),
  author VARCHAR(100),
  description TEXT,
  total_hadiths INTEGER DEFAULT 0,
  slug VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hadiths (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  collection_id UUID REFERENCES hadith_collections(id),
  hadith_number INTEGER NOT NULL,
  arabic_text TEXT,
  narrator TEXT,
  text_indonesian TEXT NOT NULL,
  topic VARCHAR(200),
  grade VARCHAR(50),
  source VARCHAR(200),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('ayah', 'hadith')),
  reference_id UUID,
  surah_id INTEGER,
  ayah_number INTEGER,
  note TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reading_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('quran', 'hadith')),
  surah_id INTEGER,
  ayah_number INTEGER,
  hadith_id UUID,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prayer_times_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  city VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  fajr TIME,
  dhuhr TIME,
  asr TIME,
  maghrib TIME,
  isha TIME,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(city, date)
);

CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200),
  content TEXT NOT NULL,
  type VARCHAR(20) DEFAULT 'general',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS daily_verses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  surah_id INTEGER REFERENCES surahs(id),
  ayah_number INTEGER,
  date DATE UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ayahs_surah ON ayahs(surah_id);
CREATE INDEX IF NOT EXISTS idx_hadiths_collection ON hadiths(collection_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_history_user ON reading_history(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_user ON notes(user_id);
`;

async function runMigrations() {
  const client = await pool.connect();
  try {
    logger.info("Running database migrations...");
    await client.query(migrations);
    logger.info("Migrations completed successfully!");
  } catch (err) {
    logger.error("Migration failed:", err);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = runMigrations;

if (require.main === module) {
  runMigrations().then(() => process.exit(0)).catch(() => process.exit(1));
}
