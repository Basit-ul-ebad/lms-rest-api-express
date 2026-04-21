const express = require("express");
const { getStudents, createStudent } = require("../controllers/studentController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

// Get students, Create student record (Admin only)
router.route("/")
    .get(protect, getStudents)
    .post(protect, authorize("admin"), createStudent);

module.exports = router;
