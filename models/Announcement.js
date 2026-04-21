const mongoose = require("mongoose");

const announcementSchema = mongoose.Schema(
    {
        title: { type: String, required: true },
        content: { type: String, required: true },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // Can be Admin or Teacher
            required: true,
        },
        targetAudience: {
            type: String,
            enum: ["all", "students", "teachers", "staff"],
            default: "all",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Announcement", announcementSchema);
