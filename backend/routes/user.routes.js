const router = require("express").Router();
const { getMe, updateMe } = require("../controllers/user.controller");
const { protect } = require("../middleware/protect");
const { bookVisit } = require("../controllers/siteVisitController");

// All user routes require a valid access token
router.use(protect);

router.get("/me",  getMe);
router.put("/me",  updateMe);
router.post("/sitevisit", bookVisit);

module.exports = router;