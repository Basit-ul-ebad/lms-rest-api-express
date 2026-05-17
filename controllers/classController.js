const Class = require("../models/Class");

const getClasses = async (req, res, next) => {
    try {
        const classes = await Class.find().populate("teacher", "name email");
        res.status(200).json(classes);
    } catch (error) {
        next(error);
    }
};

const createClass = async (req, res, next) => {
    try {
        const { name, section, teacher } = req.body;
        const newClass = await Class.create({ name, section, teacher });
        res.status(201).json(newClass);
    } catch (error) {
        next(error);
    }
};

const updateClass = async (req, res, next) => {
    try {
        const { name, section, teacher } = req.body;
        const updatedClass = await Class.findByIdAndUpdate(
            req.params.id,
            { name, section, teacher: teacher || null },
            { new: true, runValidators: true }
        );
        if (!updatedClass) {
            return res.status(404).json({ message: "Class not found" });
        }
        res.status(200).json(updatedClass);
    } catch (error) {
        next(error);
    }
};

const deleteClass = async (req, res, next) => {
    try {
        const deletedClass = await Class.findByIdAndDelete(req.params.id);
        if (!deletedClass) {
            return res.status(404).json({ message: "Class not found" });
        }
        res.status(200).json({ message: "Class deleted successfully" });
    } catch (error) {
        next(error);
    }
};

module.exports = { getClasses, createClass, updateClass, deleteClass };
