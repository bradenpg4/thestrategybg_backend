const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const port = process.env.PORT || 3001;
const { serviceSchema } = require("./service-schema");
const Joi = require("joi");

app.use(cors());
app.use(express.json({ limit: "100kb" }));

const services = [
    {
        _id: 1,
        title: "Strategic Planning",
        category: "Strategy",
        duration: "4-8 weeks",
        audience: "Business owners and leadership teams",
        description: "Create a focused plan that connects goals, priorities, and practical next steps.",
        image: "images/image-008.jpg"
    },
    {
        _id: 2,
        title: "Organizational Improvement",
        category: "Operations",
        duration: "6-10 weeks",
        audience: "Organizations improving internal systems",
        description: "Identify process challenges and improve the systems that support your team.",
        image: "images/image-012.jpg"
    },
    {
        _id: 3,
        title: "Leadership Development",
        category: "Leadership",
        duration: "Ongoing support",
        audience: "New and experienced leaders",
        description: "Build confidence, communication, and decision-making skills for leaders.",
        image: "images/image-010.jpg"
    },
    {
        _id: 4,
        title: "Team Alignment",
        category: "Teams",
        duration: "3-6 weeks",
        audience: "Teams needing stronger collaboration",
        description: "Help teams establish shared priorities, responsibilities, and ways of working.",
        image: "images/image-014.jpg"
    },
    {
        _id: 5,
        title: "Process Review",
        category: "Operations",
        duration: "2-4 weeks",
        audience: "Teams with inefficient workflows",
        description: "Review workflows to locate bottlenecks and opportunities for improvement.",
        image: "images/image-006.jpg"
    },
    {
        _id: 6,
        title: "Goal Setting Workshops",
        category: "Strategy",
        duration: "1-2 sessions",
        audience: "Leadership teams",
        description: "Bring leadership teams together to define meaningful and measurable goals.",
        image: "images/image-004.jpg"
    },
    {
        _id: 7,
        title: "Change Management Support",
        category: "Leadership",
        duration: "Based on your needs",
        audience: "Organizations navigating change",
        description: "Guide leaders and teams through organizational change with clarity and care.",
        image: "images/image-002.jpg"
    },
    {
        _id: 8,
        title: "Progress Measurement",
        category: "Performance",
        duration: "2-5 weeks",
        audience: "Organizations measuring results",
        description: "Create simple ways to track results, accountability, and meaningful progress.",
        image: "images/image-016.jpg"
    }
];

app.get("/api/services", (req, res) => {
    res.json(services);
});
app.get("/api/services", (req, res) => {
    res.json(services);
});

app.post("/api/services", (req, res) => {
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

    const nextId = services.reduce(
        (highest, service) => Math.max(highest, service._id),
        0
    ) + 1;

    const newService = {
        _id: nextId,
        ...value
    };

    services.push(newService);

    return res.status(201).json({
        success: true,
        message: "Service added successfully.",
        service: newService
    });
});

const serviceIdSchema = Joi.number()
    .integer()
    .min(1)
    .max(Number.MAX_SAFE_INTEGER)
    .required();

function validateServiceId(req, res, next) {
    const { error, value } = serviceIdSchema.validate(req.params.id);

    if (error) {
        return res.status(400).json({
            success: false,
            message: "A valid service ID is required."
        });
    }

    req.serviceId = value;
    next();
}

app.put("/api/services/:id", validateServiceId, (req, res) => {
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

    const index = services.findIndex(
        (service) => service._id === req.serviceId
    );

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: "This service could not be found."
        });
    }

    const updatedService = {
        _id: req.serviceId,
        ...value
    };

    services[index] = updatedService;

    return res.status(200).json({
        success: true,
        message: "Service updated successfully.",
        service: updatedService
    });
});

app.delete("/api/services/:id", validateServiceId, (req, res) => {
    const index = services.findIndex(
        (service) => service._id === req.serviceId
    );

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: "This service could not be found."
        });
    }

    const [deletedService] = services.splice(index, 1);

    return res.status(200).json({
        success: true,
        message: "Service deleted successfully.",
        deletedId: deletedService._id
    });
});
app.use(express.static(path.join(__dirname, "public")));

app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
});