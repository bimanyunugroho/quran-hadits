
const router = require("express").Router();
const ctrl = require("../controllers/quranController");

router.get("/surahs", ctrl.getAllSurahs);
router.get("/surahs/:id", ctrl.getSurahById);
router.get("/surahs/:surah_id/ayahs/:ayah_number", ctrl.getAyah);
router.get("/search", ctrl.searchQuran);
router.get("/daily-verse", ctrl.getDailyVerse);

module.exports = router;
