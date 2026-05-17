const express = require("express");
const { getStudents, createStudent, updateStudent, deleteStudent } = require("../controllers/studentController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

// Get students, Create student record (Admin and Teacher allowed)
router.route("/")
    .get(protect, getStudents)
    .post(protect, authorize("admin", "teacher"), createStudent);

router.route("/:id")
    .put(protect, authorize("admin", "teacher"), updateStudent)
    .delete(protect, authorize("admin", "teacher"), deleteStudent);

module.exports = router;
