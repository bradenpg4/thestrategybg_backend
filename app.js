require("dotenv").config();
console.log("MongoDB environment check:", {
    hasValue: Boolean(process.env.MONGODB_URI),
    matchingKeys: Object.keys(process.env).filter((key) =>
        key.toUpperCase().includes("MONGO")
    )
});

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const multer = require("multer");
const Joi = require("joi");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const Service = require("./models/service");
const { serviceSchema } = require("./service-schema");

const app = express();
const port = process.env.PORT || 3001;

const publicDirectory = path.join(__dirname, "public");
const uploadDirectory = path.join(publicDirectory, "uploads");

fs.mkdirSync(uploadDirectory, { recursive: true });

app.use(cors());
app.use(express.json({ limit: "100kb" }));

app.use(express.static(publicDirectory));

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 5,
        fieldSize: 5000
    },

    fileFilter(req, file, callback) {
        if (!allowedTypes.includes(file.mimetype)) {
            const error = new Error(
                "Please upload a JPG, PNG, or WebP picture."
            );

            error.status = 400;
            error.field = "image";
            return callback(error);
        }

        callback(null, true);
    }
});

const idSchema = Joi.string()
    .hex()
    .length(24)
    .required();

function validateId(req, res, next) {
    const { error } = idSchema.validate(req.params.id);

    if (error) {
        return res.status(400).json({
            success: false,
            message: "A valid service ID is required."
        });
    }

    next();
}

function validateFields(req, res, next) {
    const { error, value } = serviceSchema.validate(req.body, {
        abortEarly: false
    });

    if (error) {
        const errors = Object.fromEntries(
            error.details.map((detail) => [
                detail.path[0] || "form",
                detail.message
            ])
        );

        return res.status(400).json({
            success: false,
            message: "Please correct the highlighted fields.",
            errors
        });
    }

    req.serviceData = value;
    next();
}

// Check the picture's header before saving it.
function getImageExtension(file) {
    const buffer = file.buffer;

    const isJpeg =
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff;

    const isPng =
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        );

    const isWebp =
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP";

    if (file.mimetype === "image/jpeg" && isJpeg) return ".jpg";
    if (file.mimetype === "image/png" && isPng) return ".png";
    if (file.mimetype === "image/webp" && isWebp) return ".webp";

    const error = new Error(
        "The selected file is not a supported picture."
    );

    error.status = 400;
    error.field = "image";
    throw error;
}

async function savePicture(file) {
    const extension = getImageExtension(file);
    const filename = `${randomUUID()}${extension}`;

    await fs.promises.writeFile(
        path.join(uploadDirectory, filename),
        file.buffer
    );

    return `uploads/${filename}`;
}

async function removeUploadedPicture(imagePath) {

    if (
        !imagePath ||
        !/^uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(imagePath)
    ) {
        return;
    }

    try {
        await fs.promises.unlink(
            path.join(publicDirectory, imagePath)
        );
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Picture cleanup failed:", error.message);
        }
    }
}


app.get("/api/services", async (req, res, next) => {
    try {
        const services = await Service.find()
            .sort({ createdAt: 1, _id: 1 });

        res.json(services);
    } catch (error) {
        next(error);
    }
});

app.post(
    "/api/services",
    upload.single("image"),
    validateFields,
    async (req, res, next) => {
        let imagePath;

        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a service picture.",
                    errors: {
                        image: "A picture is required."
                    }
                });
            }

            imagePath = await savePicture(req.file);

            const service = await Service.create({
                ...req.serviceData,
                image: imagePath
            });

            return res.status(201).json({
                success: true,
                message: "Service added successfully.",
                service
            });
        } catch (error) {
            await removeUploadedPicture(imagePath);
            next(error);
        }
    }
);

app.put(
    "/api/services/:id",
    validateId,
    upload.single("image"),
    validateFields,
    async (req, res, next) => {
        let newImagePath;

        try {
            const existingService = await Service.findById(
                req.params.id
            );

            if (!existingService) {
                return res.status(404).json({
                    success: false,
                    message: "This service could not be found."
                });
            }

            if (req.file) {
                newImagePath = await savePicture(req.file);
            }

            const service = await Service.findByIdAndUpdate(
                req.params.id,
                {
                    $set: {
                        ...req.serviceData,
                        image: newImagePath || existingService.image
                    }
                },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            );

            if (!service) {
                await removeUploadedPicture(newImagePath);

                return res.status(404).json({
                    success: false,
                    message: "This service could not be found."
                });
            }

            if (newImagePath) {
                await removeUploadedPicture(existingService.image);
            }

            return res.status(200).json({
                success: true,
                message: "Service updated successfully.",
                service
            });
        } catch (error) {
            await removeUploadedPicture(newImagePath);
            next(error);
        }
    }
);

app.delete(
    "/api/services/:id",
    validateId,
    async (req, res, next) => {
        try {
            const service = await Service.findByIdAndDelete(
                req.params.id
            );

            if (!service) {
                return res.status(404).json({
                    success: false,
                    message: "This service could not be found."
                });
            }

            await removeUploadedPicture(Service.image);

            return res.status(200).json({
                success: true,
                message: "Service deleted successfully.",
                deletedId: String(service._id)
            });
        } catch (error) {
            next(error);
        }
    }
);

app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        const message = error.code === "LIMIT_FILE_SIZE"
            ? "Pictures must be 5 MB or smaller."
            : "Upload one picture and the required service fields.";

        return res.status(400).json({
            success: false,
            message,
            errors: { image: message }
        });
    }

    if (error.status === 400) {
        return res.status(400).json({
            success: false,
            message: error.message,
            errors: error.field
                ? { [error.field]: error.message }
                : {}
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "The service information is invalid."
        });
    }

    console.error("Server error:", error.message);

    return res.status(500).json({
        success: false,
        message: "The server could not complete this request."
    });
});

async function startServer() {
    if (!process.env.MONGODB_URI) {
        console.error("MONGODB_URI is missing from your .env file.");
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: "strategybg",
            serverSelectionTimeoutMS: 15000
        });

        console.log("Connected to MongoDB!");

        app.listen(port, "0.0.0.0", () => {
            console.log(`Server running on port ${port}`);
        });
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
}

startServer();