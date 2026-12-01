
const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Admin = require("../models/Admin");
const verifyAdmin = require("../middleware/authMiddleware");
const rateLimit = require("express-rate-limit");

const router = express.Router();

// Admin Login Rate Limiter
const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// Admin Login API
router.post("/login", adminLoginLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required"
            });
        }

        const admin = await Admin.findOne({ username });

        if (!admin) {
            return res.status(401).json({
                message: "Invalid admin credentials"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid admin credentials"
            });
        }

        const token = jwt.sign(
            {
                role: "admin",
                username: admin.username
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.json({
            message: "Admin login successful!",
            token: token
        });

    } catch (error) {
        res.status(500).json({
            message: "Admin login failed"
        });
    }
});

// Admin Change Password API
router.post("/change-password", verifyAdmin, async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "Please fill all password fields."
            });
        }

        const strongPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

if (!strongPassword.test(newPassword)) {
    return res.status(400).json({
        message: "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character."
    });
}

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "New passwords do not match."
            });
        }

        const admin = await Admin.findOne({
            username: req.admin.username
        });

        if (!admin) {
            return res.status(404).json({
                message: "Admin not found."
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Current password is incorrect."
            });
        }

        admin.password = await bcrypt.hash(newPassword, 12);
        await admin.save();

        res.json({
            message: "Password changed successfully! Please login again."
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to change password."
        });
    }
});

module.exports = router;
