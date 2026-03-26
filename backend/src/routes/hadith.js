
const router = require("express").Router();
const ctrl = require("../controllers/hadithController");

router.get("/collections", ctrl.getCollections);
router.get("/collections/:slug", ctrl.getHadithsByCollection);
router.get("/hadiths/:id", ctrl.getHadithById);
router.get("/search", ctrl.searchHadiths);
router.get("/topics", ctrl.getTopics);
router.get("/random", ctrl.getRandomHadith);

module.exports = router;
