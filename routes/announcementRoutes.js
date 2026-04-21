const express = require("express");
const { getAnnouncements, createAnnouncement } = require("../controllers/announcementController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.route("/")
    .get(protect, getAnnouncements)
    .post(protect, authorize("admin", "teacher"), createAnnouncement);

module.exports = router;
