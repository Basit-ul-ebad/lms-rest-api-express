const express = require("express");
const { getTeachers, createTeacher, updateTeacher, deleteTeacher } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.route("/teachers")
    .get(protect, getTeachers)
    .post(protect, authorize("admin"), createTeacher);

router.route("/teachers/:id")
    .put(protect, authorize("admin"), updateTeacher)
    .delete(protect, authorize("admin"), deleteTeacher);

module.exports = router;
