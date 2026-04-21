const mongoose = require("mongoose");

const homeworkSchema = mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Class",
            required: true,
        },
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        dueDate: { type: Date, required: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Homework", homeworkSchema);
