const express = require("express");
const { getAttendance, markAttendance } = require("../controllers/attendanceController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.route("/")
    .get(protect, getAttendance)
    .post(protect, authorize("teacher", "admin"), markAttendance);

module.exports = router;
