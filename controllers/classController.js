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

module.exports = { getClasses, createClass };
