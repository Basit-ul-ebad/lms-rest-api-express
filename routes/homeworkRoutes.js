const express = require("express");
const { getHomeworks, createHomework, updateHomework, deleteHomework, submitHomework } = require("../controllers/homeworkController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.route("/")
    .get(protect, getHomeworks)
    .post(protect, authorize("teacher", "admin"), createHomework);

router.route("/:id")
    .put(protect, authorize("teacher", "admin"), updateHomework)
    .delete(protect, authorize("teacher", "admin"), deleteHomework);

router.route("/:id/submit")
    .post(protect, authorize("student"), submitHomework);

module.exports = router;
