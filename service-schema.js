const Joi = require("joi");

const categories = [
    "Strategy",
    "Operations",
    "Leadership",
    "Teams",
    "Performance"
];

const serviceImages = [
    { value: "images/image-002.jpg", label: "Team Discussion" },
    { value: "images/image-004.jpg", label: "Strategic Planning" },
    { value: "images/image-006.jpg", label: "Business Meeting" },
    { value: "images/image-008.jpg", label: "Team Collaboration" },
    { value: "images/image-010.jpg", label: "Leadership" },
    { value: "images/image-012.jpg", label: "Project Review" },
    { value: "images/image-014.jpg", label: "Team Alignment" },
    { value: "images/image-016.jpg", label: "Measuring Progress" }
];

const serviceSchema = Joi.object({
    title: Joi.string().trim().min(3).max(100).required(),

    category: Joi.string()
        .valid(...categories)
        .required(),

    duration: Joi.string().trim().min(3).max(80).required(),

    audience: Joi.string().trim().min(3).max(160).required(),

    description: Joi.string()
        .trim()
        .min(20)
        .max(1000)
        .required(),

    image: Joi.string()
        .valid(...serviceImages.map((image) => image.value))
        .required()
}).unknown(false).required();

module.exports = { serviceSchema, categories, serviceImages };