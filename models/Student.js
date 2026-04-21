const mongoose = require("mongoose");

const studentSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
            unique: true,
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Class",
            required: true,
        },
        rollNumber: { type: String, required: true },
        parentContact: { type: String },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
