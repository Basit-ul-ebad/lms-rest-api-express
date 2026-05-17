const Student = require("../models/Student");
const User = require("../models/User");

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
        const { name, email, password, classId, rollNumber, parentContact } = req.body;

        // Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User with this email already exists" });
        }

        // 1. Create User credentials
        const user = await User.create({
            name,
            email,
            password: password || "student123", // default password
            role: "student"
        });

        // 2. Create Student profile linked to User
        const student = await Student.create({
            user: user._id,
            classId,
            rollNumber,
            parentContact
        });

        const populatedStudent = await Student.findById(student._id)
            .populate("user", "name email")
            .populate("classId", "name section");

        res.status(201).json(populatedStudent);
    } catch (error) {
        next(error);
    }
};

const updateStudent = async (req, res, next) => {
    try {
        const { name, email, classId, rollNumber, parentContact } = req.body;
        
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        // 1. Update linked User
        if (name || email) {
            await User.findByIdAndUpdate(student.user, { name, email }, { runValidators: true });
        }

        // 2. Update Student Profile
        student.classId = classId || student.classId;
        student.rollNumber = rollNumber || student.rollNumber;
        student.parentContact = parentContact || student.parentContact;
        await student.save();

        const updatedStudent = await Student.findById(student._id)
            .populate("user", "name email")
            .populate("classId", "name section");

        res.status(200).json(updatedStudent);
    } catch (error) {
        next(error);
    }
};

const deleteStudent = async (req, res, next) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        // 1. Delete linked User credentials
        await User.findByIdAndDelete(student.user);

        // 2. Delete Student profile
        await Student.findByIdAndDelete(student._id);

        res.status(200).json({ message: "Student and credentials deleted successfully" });
    } catch (error) {
        next(error);
    }
};

module.exports = { getStudents, createStudent, updateStudent, deleteStudent };
