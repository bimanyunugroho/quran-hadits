
const router = require("express").Router();
const ctrl = require("../controllers/bookmarkController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);
router.get("/", ctrl.getBookmarks);
router.post("/", ctrl.addBookmark);
router.delete("/:id", ctrl.removeBookmark);

module.exports = router;
