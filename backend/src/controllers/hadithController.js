
const pool = require("../config/database");

exports.getCollections = async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM hadith_collections ORDER BY name");
    res.json({ success: true, total: result.rowCount, data: result.rows });
  } catch (err) { next(err); }
};

exports.getHadithsByCollection = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { page = 1, limit = 20, topic } = req.query;
    const offset = (page - 1) * limit;
    const col = await pool.query("SELECT * FROM hadith_collections WHERE slug=$1", [slug]);
    if (!col.rows[0]) return res.status(404).json({ success: false, message: "Koleksi tidak ditemukan" });
    let where = "WHERE collection_id=$1";
    const params = [col.rows[0].id];
    if (topic) { where += " AND topic ILIKE $" + (params.length + 1); params.push(`%${topic}%`); }
    const count = await pool.query(`SELECT COUNT(*) FROM hadiths ${where}`, params);
    const hadiths = await pool.query(`SELECT * FROM hadiths ${where} ORDER BY hadith_number LIMIT $${params.length+1} OFFSET $${params.length+2}`, [...params, limit, offset]);
    res.json({ success: true, collection: col.rows[0], total: parseInt(count.rows[0].count), page: parseInt(page), data: hadiths.rows });
  } catch (err) { next(err); }
};

exports.getHadithById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT h.*, c.name as collection_name, c.slug FROM hadiths h JOIN hadith_collections c ON c.id=h.collection_id WHERE h.id=$1", [id]);
    if (!result.rows[0]) return res.status(404).json({ success: false, message: "Hadits tidak ditemukan" });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { next(err); }
};

exports.searchHadiths = async (req, res, next) => {
  try {
    const { q, collection } = req.query;
    if (!q) return res.status(400).json({ success: false, message: "Query diperlukan" });
    let where = "WHERE (h.text_indonesian ILIKE $1 OR h.topic ILIKE $1 OR h.narrator ILIKE $1)";
    const params = [`%${q}%`];
    if (collection) { where += " AND c.slug=$" + (params.length + 1); params.push(collection); }
    const result = await pool.query(`SELECT h.*, c.name as collection_name, c.slug FROM hadiths h JOIN hadith_collections c ON c.id=h.collection_id ${where} LIMIT 50`, params);
    res.json({ success: true, total: result.rowCount, data: result.rows });
  } catch (err) { next(err); }
};

exports.getTopics = async (req, res, next) => {
  try {
    const result = await pool.query("SELECT DISTINCT topic FROM hadiths WHERE topic IS NOT NULL ORDER BY topic");
    res.json({ success: true, data: result.rows.map(r => r.topic) });
  } catch (err) { next(err); }
};

exports.getRandomHadith = async (req, res, next) => {
  try {
    const result = await pool.query("SELECT h.*, c.name as collection_name, c.slug FROM hadiths h JOIN hadith_collections c ON c.id=h.collection_id ORDER BY RANDOM() LIMIT 1");
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { next(err); }
};
