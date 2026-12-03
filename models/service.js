const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 100
        },
        category: {
            type: String,
            required: true,
            enum: [
                "Strategy",
                "Operations",
                "Leadership",
                "Teams",
                "Performance"
            ]
        },
        duration: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 80
        },
        audience: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 160
        },
        description: {
            type: String,
            required: true,
            trim: true,
            minlength: 20,
            maxlength: 1000
        },
        image: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

module.exports = mongoose.model("Service", serviceSchema);