const mongoose = require("mongoose");

const quizSchema = mongoose.Schema(
    {
        title: { type: String, required: true },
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
        totalMarks: { type: Number, required: true },
        date: { type: Date, required: true },
        results: [
            {
                studentId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Student",
                },
                score: { type: Number },
            },
        ],
    },
    { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);
