const express = require("express");
const { getClasses, createClass, updateClass, deleteClass } = require("../controllers/classController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

// Get all classes (any logged in user), Create class (Admin only)
router.route("/").get(protect, getClasses).post(protect, authorize("admin"), createClass);

router.route("/:id")
    .put(protect, authorize("admin"), updateClass)
    .delete(protect, authorize("admin"), deleteClass);

module.exports = router;
