const Homework = require("../models/Homework");

const getHomeworks = async (req, res, next) => {
    try {
        const homeworks = await Homework.find().populate("classId").populate("teacherId", "name email");
        res.status(200).json(homeworks);
    } catch (error) {
        next(error);
    }
};

const createHomework = async (req, res, next) => {
    try {
        const { title, description, classId, dueDate } = req.body;
        const homework = await Homework.create({ title, description, classId, teacherId: req.user._id, dueDate });
        res.status(201).json(homework);
    } catch (error) {
        next(error);
    }
};

module.exports = { getHomeworks, createHomework };
