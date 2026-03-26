
const pool = require("../config/database");

exports.getBookmarks = async (req, res, next) => {
  try {
    const { type } = req.query;
    let where = "WHERE b.user_id=$1";
    const params = [req.user.id];
    if (type) { where += " AND b.type=$" + (params.length + 1); params.push(type); }
    const result = await pool.query(`SELECT b.*, s.name_latin, s.name_indonesian FROM bookmarks b LEFT JOIN surahs s ON s.id=b.surah_id ${where} ORDER BY b.created_at DESC`, params);
    res.json({ success: true, total: result.rowCount, data: result.rows });
  } catch (err) { next(err); }
};

exports.addBookmark = async (req, res, next) => {
  try {
    const { type, reference_id, surah_id, ayah_number, note } = req.body;
    const exists = await pool.query("SELECT id FROM bookmarks WHERE user_id=$1 AND type=$2 AND surah_id=$3 AND ayah_number=$4", [req.user.id, type, surah_id, ayah_number]);
    if (exists.rows[0]) return res.status(400).json({ success: false, message: "Sudah dibookmark" });
    const result = await pool.query(
      "INSERT INTO bookmarks (user_id,type,reference_id,surah_id,ayah_number,note) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *",
      [req.user.id, type, reference_id, surah_id, ayah_number, note]
    );
    res.status(201).json({ success: true, message: "Bookmark ditambahkan", data: result.rows[0] });
  } catch (err) { next(err); }
};

exports.removeBookmark = async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM bookmarks WHERE id=$1 AND user_id=$2 RETURNING id", [req.params.id, req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ success: false, message: "Bookmark tidak ditemukan" });
    res.json({ success: true, message: "Bookmark dihapus" });
  } catch (err) { next(err); }
};
