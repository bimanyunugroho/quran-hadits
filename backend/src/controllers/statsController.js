
const pool = require("../config/database");

exports.getStats = async (req, res, next) => {
  try {
    const [surahs, ayahs, hadiths, collections, users] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM surahs"),
      pool.query("SELECT COUNT(*) FROM ayahs"),
      pool.query("SELECT COUNT(*) FROM hadiths"),
      pool.query("SELECT COUNT(*) FROM hadith_collections"),
      pool.query("SELECT COUNT(*) FROM users WHERE is_active=true"),
    ]);
    res.json({
      success: true,
      data: {
        total_surahs: parseInt(surahs.rows[0].count),
        total_ayahs: parseInt(ayahs.rows[0].count),
        total_hadiths: parseInt(hadiths.rows[0].count),
        total_collections: parseInt(collections.rows[0].count),
        total_users: parseInt(users.rows[0].count),
      }
    });
  } catch (err) { next(err); }
};
