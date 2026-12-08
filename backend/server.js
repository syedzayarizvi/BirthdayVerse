
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Admin = require("./models/Admin");
const Friend = require("./models/Friend");
const cors = require("cors");
const helmet = require("helmet");
const friendRoutes = require("./routes/friendRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(express.json({ limit: "10kb" }));
const allowedOrigins = [
    "http://127.0.0.1:5500",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins
}));
app.use("/api/friends", friendRoutes);
app.use("/api/admin", adminRoutes);



 // MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log("MongoDB Connected Successfully!");

        try {
            // Find original admin
            let admin = await Admin.findOne({
                username: process.env.ADMIN_USERNAME
            });

            // Create original admin if not found
            if (!admin) {
                const hashedPassword = await bcrypt.hash(
                    process.env.ADMIN_PASSWORD,
                    12
                );

                admin = await Admin.create({
                    username: process.env.ADMIN_USERNAME,
                    password: hashedPassword
                });

                console.log("Admin account created successfully!");

            } else if (process.env.RESET_ADMIN_PASSWORD === "true") {

                // Reset original admin password if requested
                admin.password = await bcrypt.hash(
                    process.env.ADMIN_PASSWORD,
                    12
                );

                await admin.save();

                console.log("Admin password reset successfully!");
            }

            // Migrate existing friends to the original admin
            const existingFriends = await Friend.updateMany(
                {
                    $or: [
                        { adminId: { $exists: false } },
                        { adminId: null }
                    ]
                },
                {
                    $set: {
                        adminId: admin._id
                    }
                }
            );

            console.log(
                `Existing friends migrated: ${existingFriends.modifiedCount}`
            );

                } catch (error) {
            console.error("Admin setup failed:", error.message);
            process.exit(1);
        }
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
    });


// Test Route
app.get("/", (req, res) => {
    res.send("🎂 BirthdayVerse Backend is Running!");
});

// Start Server
app.listen(PORT, () => {
    console.log(`BirthdayVerse server running on port ${PORT}`);
});
