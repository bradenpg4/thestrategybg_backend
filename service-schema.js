const Joi = require("joi");

const categories = [
    "Strategy",
    "Operations",
    "Leadership",
    "Teams",
    "Performance"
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
        .required()
}).unknown(false).required();

module.exports = { serviceSchema, categories };