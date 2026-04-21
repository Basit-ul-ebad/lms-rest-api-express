const express = require("express");
const { getHomeworks, createHomework } = require("../controllers/homeworkController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.route("/")
    .get(protect, getHomeworks)
    .post(protect, authorize("teacher", "admin"), createHomework);

module.exports = router;
