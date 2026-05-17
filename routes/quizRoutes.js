const express = require("express");
const { getQuizzes, createQuiz, updateQuiz, deleteQuiz, markQuiz } = require("../controllers/quizController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.route("/")
    .get(protect, getQuizzes)
    .post(protect, authorize("teacher", "admin"), createQuiz);

router.route("/:id")
    .put(protect, authorize("teacher", "admin"), updateQuiz)
    .delete(protect, authorize("teacher", "admin"), deleteQuiz);

router.route("/:id/marks")
    .put(protect, authorize("teacher", "admin"), markQuiz);

module.exports = router;
