const express = require("express");
const { getQuizzes, createQuiz } = require("../controllers/quizController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.route("/")
    .get(protect, getQuizzes)
    .post(protect, authorize("teacher", "admin"), createQuiz);

module.exports = router;
