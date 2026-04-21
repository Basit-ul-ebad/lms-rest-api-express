const mongoose = require("mongoose");

const classSchema = mongoose.Schema(
    {
        name: { type: String, required: true }, // e.g., "10th Grade"
        section: { type: String, required: true }, // e.g., "A", "B"
        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // Role needs to be "teacher"
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Class", classSchema);
