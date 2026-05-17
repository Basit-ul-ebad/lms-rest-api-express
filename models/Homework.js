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
        submissions: [
            {
                studentId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Student",
                    required: true,
                },
                content: { type: String, required: true },
                submittedAt: { type: Date, default: Date.now }
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("Homework", homeworkSchema);
