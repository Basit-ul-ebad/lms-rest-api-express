const Quiz = require("../models/Quiz");

const getQuizzes = async (req, res, next) => {
    try {
        const quizzes = await Quiz.find().populate("classId").populate("teacherId", "name");
        res.status(200).json(quizzes);
    } catch (error) {
        next(error);
    }
};

const createQuiz = async (req, res, next) => {
    try {
        const { title, classId, totalMarks, date } = req.body;
        const quiz = await Quiz.create({ title, classId, teacherId: req.user._id, totalMarks, date });
        res.status(201).json(quiz);
    } catch (error) {
        next(error);
    }
};

module.exports = { getQuizzes, createQuiz };
