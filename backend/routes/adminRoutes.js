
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

// Admin Registration Rate Limiter
const adminRegisterLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many registration attempts. Please try again later."
    }
});

// Admin Registration API
router.post("/register", adminRegisterLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;

       if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password
) {
    return res.status(400).json({
        message: "Valid username and password are required."
    });
}

const cleanUsername = username.trim();

        if (!cleanUsername) {
            return res.status(400).json({
                message: "Username cannot be empty."
            });
        }

        if (cleanUsername.length < 3 || cleanUsername.length > 30) {
            return res.status(400).json({
                message: "Username must be 3 to 30 characters long."
            });
        }

        const strongPassword =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

        if (!strongPassword.test(password)) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character."
            });
        }

        const existingAdmin = await Admin.findOne({
            username: cleanUsername
        });

        if (existingAdmin) {
            return res.status(409).json({
                message: "This username is already taken."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newAdmin = await Admin.create({
            username: cleanUsername,
            password: hashedPassword
        });

        res.status(201).json({
            message: "Admin account created successfully!",
            admin: {
                id: newAdmin._id,
                username: newAdmin.username
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This username is already taken."
            });
        }

        res.status(500).json({
            message: "Unable to create admin account."
        });
    }
});

// Admin Login API
router.post("/login", adminLoginLimiter, async (req, res) => {
    try {
        const { username, password } = req.body;

if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password
) {
    return res.status(400).json({
        message: "Valid username and password are required."
    });
}

const cleanUsername = username.trim();

const admin = await Admin.findOne({
    username: cleanUsername
});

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
        adminId: admin._id.toString(),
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

       const admin = await Admin.findById(req.admin.adminId);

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
