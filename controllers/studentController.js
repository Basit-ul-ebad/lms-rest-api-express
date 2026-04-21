const Student = require("../models/Student");

const getStudents = async (req, res, next) => {
    try {
        const students = await Student.find()
            .populate("user", "name email")
            .populate("classId", "name section");
        res.status(200).json(students);
    } catch (error) {
        next(error);
    }
};

const createStudent = async (req, res, next) => {
    try {
        const { user, classId, rollNumber, parentContact } = req.body;
        const student = await Student.create({ user, classId, rollNumber, parentContact });
        res.status(201).json(student);
    } catch (error) {
        next(error);
    }
};

module.exports = { getStudents, createStudent };
