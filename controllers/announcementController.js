const Announcement = require("../models/Announcement");

const getAnnouncements = async (req, res, next) => {
    try {
        const announcements = await Announcement.find().populate("author", "name role");
        res.status(200).json(announcements);
    } catch (error) {
        next(error);
    }
};

const createAnnouncement = async (req, res, next) => {
    try {
        const { title, content, targetAudience } = req.body;
        const announcement = await Announcement.create({ title, content, author: req.user._id, targetAudience });
        res.status(201).json(announcement);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAnnouncements, createAnnouncement };
