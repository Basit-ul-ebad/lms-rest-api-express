const Homework = require("../models/Homework");
const Student = require("../models/Student");

const getHomeworks = async (req, res, next) => {
    try {
        const homeworks = await Homework.find()
            .populate("classId")
            .populate("teacherId", "name email")
            .populate("submissions.studentId", "rollNumber");
        res.status(200).json(homeworks);
    } catch (error) {
        next(error);
    }
};

const createHomework = async (req, res, next) => {
    try {
        const { title, description, classId, dueDate } = req.body;
        const homework = await Homework.create({ 
            title, 
            description, 
            classId, 
            teacherId: req.user._id, 
            dueDate 
        });
        res.status(201).json(homework);
    } catch (error) {
        next(error);
    }
};

const updateHomework = async (req, res, next) => {
    try {
        const { title, description, classId, dueDate } = req.body;
        const homework = await Homework.findById(req.params.id);
        if (!homework) {
            return res.status(404).json({ message: "Homework not found" });
        }
        
        // Authorization check: Only creator or admin can edit
        if (homework.teacherId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }

        homework.title = title || homework.title;
        homework.description = description || homework.description;
        homework.classId = classId || homework.classId;
        homework.dueDate = dueDate || homework.dueDate;

        await homework.save();
        res.status(200).json(homework);
    } catch (error) {
        next(error);
    }
};

const deleteHomework = async (req, res, next) => {
    try {
        const homework = await Homework.findById(req.params.id);
        if (!homework) {
            return res.status(404).json({ message: "Homework not found" });
        }

        if (homework.teacherId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Unauthorized" });
        }

        await Homework.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Homework deleted successfully" });
    } catch (error) {
        next(error);
    }
};

const submitHomework = async (req, res, next) => {
    try {
        const { content } = req.body;
        const homework = await Homework.findById(req.params.id);
        if (!homework) {
            return res.status(404).json({ message: "Homework not found" });
        }

        // Find student profile linked to this User
        const student = await Student.findOne({ user: req.user._id });
        if (!student) {
            return res.status(404).json({ message: "Student profile not found" });
        }

        // Check if student already submitted
        const alreadySubmitted = homework.submissions.some(
            (sub) => sub.studentId.toString() === student._id.toString()
        );
        if (alreadySubmitted) {
            return res.status(400).json({ message: "You have already submitted this assignment" });
        }

        homework.submissions.push({
            studentId: student._id,
            content,
            submittedAt: new Date()
        });

        await homework.save();
        res.status(200).json({ message: "Homework submitted successfully", homework });
    } catch (error) {
        next(error);
    }
};

module.exports = { getHomeworks, createHomework, updateHomework, deleteHomework, submitHomework };
