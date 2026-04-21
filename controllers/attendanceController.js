const Attendance = require("../models/Attendance");

const getAttendance = async (req, res, next) => {
    try {
        const attendance = await Attendance.find().populate("classId");
        res.status(200).json(attendance);
    } catch (error) {
        next(error);
    }
};

const markAttendance = async (req, res, next) => {
    try {
        const { classId, date, records } = req.body;
        const attendance = await Attendance.create({ classId, date, records });
        res.status(201).json(attendance);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAttendance, markAttendance };
