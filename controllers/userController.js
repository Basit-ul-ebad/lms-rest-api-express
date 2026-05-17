const User = require("../models/User");

const getTeachers = async (req, res, next) => {
    try {
        const teachers = await User.find({ role: "teacher" }).select("-password");
        res.status(200).json(teachers);
    } catch (error) {
        next(error);
    }
};

const createTeacher = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const teacher = await User.create({
            name,
            email,
            password: password || "teacher123", // default password
            role: "teacher"
        });

        res.status(201).json({
            _id: teacher._id,
            name: teacher.name,
            email: teacher.email,
            role: teacher.role
        });
    } catch (error) {
        next(error);
    }
};

const updateTeacher = async (req, res, next) => {
    try {
        const { name, email } = req.body;
        const teacher = await User.findById(req.params.id);
        
        if (!teacher || teacher.role !== "teacher") {
            return res.status(404).json({ message: "Teacher not found" });
        }

        teacher.name = name || teacher.name;
        teacher.email = email || teacher.email;
        await teacher.save();

        res.status(200).json({
            _id: teacher._id,
            name: teacher.name,
            email: teacher.email,
            role: teacher.role
        });
    } catch (error) {
        next(error);
    }
};

const deleteTeacher = async (req, res, next) => {
    try {
        const teacher = await User.findById(req.params.id);
        
        if (!teacher || teacher.role !== "teacher") {
            return res.status(404).json({ message: "Teacher not found" });
        }

        await User.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Teacher account deleted successfully" });
    } catch (error) {
        next(error);
    }
};

module.exports = { getTeachers, createTeacher, updateTeacher, deleteTeacher };
