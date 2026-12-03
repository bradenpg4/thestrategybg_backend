require("dotenv").config();

const mongoose = require("mongoose");
const Service = require("./models/service");

const services = [
    {
        title: "Strategic Planning",
        category: "Strategy",
        duration: "4-8 weeks",
        audience: "Business owners and leadership teams",
        description: "Create a focused plan that connects goals, priorities, and practical next steps.",
        image: "images/image-008.jpg"
    },
    {
        title: "Organizational Improvement",
        category: "Operations",
        duration: "6-10 weeks",
        audience: "Organizations improving internal systems",
        description: "Identify process challenges and improve the systems that support your team.",
        image: "images/image-012.jpg"
    },
    {
        title: "Leadership Development",
        category: "Leadership",
        duration: "Ongoing support",
        audience: "New and experienced leaders",
        description: "Build confidence, communication, and decision-making skills for leaders.",
        image: "images/image-010.jpg"
    },
    {
        title: "Team Alignment",
        category: "Teams",
        duration: "3-6 weeks",
        audience: "Teams needing stronger collaboration",
        description: "Help teams establish shared priorities, responsibilities, and ways of working.",
        image: "images/image-014.jpg"
    },
    {
        title: "Process Review",
        category: "Operations",
        duration: "2-4 weeks",
        audience: "Teams with inefficient workflows",
        description: "Review workflows to locate bottlenecks and opportunities for improvement.",
        image: "images/image-006.jpg"
    },
    {
        title: "Goal Setting Workshops",
        category: "Strategy",
        duration: "1-2 sessions",
        audience: "Leadership teams",
        description: "Bring leadership teams together to define meaningful and measurable goals.",
        image: "images/image-004.jpg"
    },
    {
        title: "Change Management Support",
        category: "Leadership",
        duration: "Based on your needs",
        audience: "Organizations navigating change",
        description: "Guide leaders and teams through organizational change with clarity and care.",
        image: "images/image-002.jpg"
    },
    {
        title: "Progress Measurement",
        category: "Performance",
        duration: "2-5 weeks",
        audience: "Organizations measuring results",
        description: "Create simple ways to track results, accountability, and meaningful progress.",
        image: "images/image-016.jpg"
    }
];

async function seedServices() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from .env.");
        }

        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: "strategybg",
            serverSelectionTimeoutMS: 15000
        });

        let added = 0;

        for (const service of services) {
            const existing = await Service.findOne({
                title: service.title
            });

            if (!existing) {
                await Service.create(service);
                added++;
            }
        }

        console.log(`Added ${added} services.`);
        console.log("Service import complete!");
    } catch (error) {
        console.error("Import failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedServices();