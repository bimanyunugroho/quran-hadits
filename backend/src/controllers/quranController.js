
const pool = require("../config/database");

exports.getAllSurahs = async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM surahs ORDER BY id");
    res.json({ success: true, total: result.rowCount, data: result.rows });
  } catch (err) { next(err); }
};

exports.getSurahById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const surah = await pool.query("SELECT * FROM surahs WHERE id=$1", [id]);
    if (!surah.rows[0]) return res.status(404).json({ success: false, message: "Surah tidak ditemukan" });
    const ayahs = await pool.query("SELECT * FROM ayahs WHERE surah_id=$1 ORDER BY ayah_number", [id]);
    res.json({ success: true, data: { ...surah.rows[0], ayahs: ayahs.rows } });
  } catch (err) { next(err); }
};

exports.getAyah = async (req, res, next) => {
  try {
    const { surah_id, ayah_number } = req.params;
    const result = await pool.query("SELECT a.*, s.name_latin, s.name_indonesian FROM ayahs a JOIN surahs s ON s.id=a.surah_id WHERE a.surah_id=$1 AND a.ayah_number=$2", [surah_id, ayah_number]);
    if (!result.rows[0]) return res.status(404).json({ success: false, message: "Ayat tidak ditemukan" });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { next(err); }
};

exports.searchQuran = async (req, res, next) => {
  try {
    const { q, type = "all" } = req.query;
    if (!q) return res.status(400).json({ success: false, message: "Query pencarian diperlukan" });
    let query = "";
    if (type === "arabic") {
      query = "SELECT a.*, s.name_latin, s.name_indonesian FROM ayahs a JOIN surahs s ON s.id=a.surah_id WHERE a.text_arabic ILIKE $1 LIMIT 50";
    } else if (type === "terjemahan") {
      query = "SELECT a.*, s.name_latin, s.name_indonesian FROM ayahs a JOIN surahs s ON s.id=a.surah_id WHERE a.translation_id ILIKE $1 LIMIT 50";
    } else {
      query = "SELECT a.*, s.name_latin, s.name_indonesian FROM ayahs a JOIN surahs s ON s.id=a.surah_id WHERE a.translation_id ILIKE $1 OR a.text_arabic ILIKE $1 OR a.tafsir_short ILIKE $1 LIMIT 50";
    }
    const result = await pool.query(query, [`%${q}%`]);
    res.json({ success: true, total: result.rowCount, data: result.rows });
  } catch (err) { next(err); }
};

exports.getDailyVerse = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const cached = await pool.query("SELECT dv.*, a.text_arabic, a.text_latin, a.translation_id, a.tafsir_short, s.name_latin, s.name_indonesian FROM daily_verses dv JOIN ayahs a ON a.surah_id=dv.surah_id AND a.ayah_number=dv.ayah_number JOIN surahs s ON s.id=dv.surah_id WHERE dv.date=$1", [today]);
    if (cached.rows[0]) return res.json({ success: true, data: cached.rows[0] });
    // random ayah from Al-Fatihah or short surahs
    const randomAyah = await pool.query("SELECT a.*, s.name_latin, s.name_indonesian FROM ayahs a JOIN surahs s ON s.id=a.surah_id WHERE a.surah_id IN (1,112,113,114) ORDER BY RANDOM() LIMIT 1");
    if (randomAyah.rows[0]) {
      const r = randomAyah.rows[0];
      await pool.query("INSERT INTO daily_verses (surah_id, ayah_number, date) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", [r.surah_id, r.ayah_number, today]);
      return res.json({ success: true, data: { ...r, date: today } });
    }
    res.status(404).json({ success: false, message: "Ayat tidak ditemukan" });
  } catch (err) { next(err); }
};
