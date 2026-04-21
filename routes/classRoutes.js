const express = require("express");
const { getClasses, createClass } = require("../controllers/classController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

// Get all classes (any logged in user), Create class (Admin only)
router.route("/").get(protect, getClasses).post(protect, authorize("admin"), createClass);

module.exports = router;
