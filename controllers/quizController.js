const Quiz = require("../models/Quiz");

const getQuizzes = async (req, res, next) => {
    try {
        const quizzes = await Quiz.find()
            .populate("classId")
            .populate("teacherId", "name email")
            .populate("results.studentId");
        res.status(200).json(quizzes);
    } catch (error) {
        next(error);
    }
};

const createQuiz = async (req, res, next) => {
    try {
        const { title, classId, totalMarks, date } = req.body;
        const quiz = await Quiz.create({ 
            title, 
            classId, 
            teacherId: req.user._id, 
            totalMarks, 
            date 
        });
        res.status(201).json(quiz);
    } catch (error) {
        next(error);
    }
};

const updateQuiz = async (req, res, next) => {
    try {
        const { title, classId, totalMarks, date } = req.body;
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        if (quiz.teacherId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }

        quiz.title = title || quiz.title;
        quiz.classId = classId || quiz.classId;
        quiz.totalMarks = totalMarks || quiz.totalMarks;
        quiz.date = date || quiz.date;

        await quiz.save();
        res.status(200).json(quiz);
    } catch (error) {
        next(error);
    }
};

const deleteQuiz = async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        if (quiz.teacherId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }

        await Quiz.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Quiz deleted successfully" });
    } catch (error) {
        next(error);
    }
};

const markQuiz = async (req, res, next) => {
    try {
        const { studentId, score } = req.body;
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        if (quiz.teacherId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }

        const resultIndex = quiz.results.findIndex(
            (r) => r.studentId.toString() === studentId.toString()
        );

        if (resultIndex > -1) {
            quiz.results[resultIndex].score = score;
        } else {
            quiz.results.push({ studentId, score });
        }

        await quiz.save();
        
        const updatedQuiz = await Quiz.findById(quiz._id)
            .populate("classId")
            .populate("teacherId", "name email")
            .populate("results.studentId");

        res.status(200).json({ message: "Quiz marks updated successfully", quiz: updatedQuiz });
    } catch (error) {
        next(error);
    }
};

module.exports = { getQuizzes, createQuiz, updateQuiz, deleteQuiz, markQuiz };
