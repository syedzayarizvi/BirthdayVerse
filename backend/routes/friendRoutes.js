
const express = require("express");
const bcrypt = require("bcrypt");
const Friend = require("../models/Friend");
const verifyAdmin = require("../middleware/authMiddleware");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const verifyFriend = require("../middleware/friendAuthMiddleware");

const router = express.Router();
// Validate Custom Quiz Questions
function validateQuestions(questions) {

    if (!Array.isArray(questions)) {
        return false;
    }

    return questions.every(function(item) {

        if (
            !item.question ||
            typeof item.question !== "string" ||
            !Array.isArray(item.options) ||
            item.options.length !== 4 ||
            !item.answer
        ) {
            return false;
        }

        const options = item.options.map(option =>
            typeof option === "string" ? option.trim() : ""
        );

        if (
            !item.question.trim() ||
            options.some(option => !option) ||
            !options.includes(item.answer.trim())
        ) {
            return false;
        }

        return true;
    });
}

// Friend Login Rate Limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});
// Friend Login API
router.post("/login", loginLimiter, async (req, res) => {
    try {
        const { name, password, friendId } = req.body;
       if (!name || !password || !friendId) {
    return res.status(400).json({
        message: "Valid birthday link, name and password are required"
    });
}

if (!/^[a-f\d]{24}$/i.test(friendId)) {
    return res.status(400).json({
        message: "Invalid birthday link"
    });
}

const friend = await Friend.findOne({
    name: name.trim(),
    ...(friendId ? { _id: friendId } : {})
});

        if (!friend) {
            return res.status(401).json({
                message: "Invalid name or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            friend.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid name or password"
            });
        }

        // Generate Friend JWT Token
        const token = jwt.sign(
            {
                role: "friend",
                friendId: friend._id.toString(),
                tokenVersion: friend.tokenVersion || 0
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

        res.json({
            message: "Login successful!",
            token,
            friend: {
                id: friend._id,
                name: friend.name,
                birthday: friend.birthday,
                message: friend.message,
                music: friend.music || "classic"
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});


// Friend Registration API
router.post("/register", verifyAdmin, async (req, res) => {
    try {
        const { name, birthday, password, message, music, questions = [] } = req.body;

        const allowedMusic = ["classic", "piano", "party", "cheerful", "none"];

const selectedMusic = music || "classic";

if (!allowedMusic.includes(selectedMusic)) {
    return res.status(400).json({
        message: "Invalid music selection."
    });
}

if (!validateQuestions(questions)) {
    return res.status(400).json({
        message: "Invalid quiz questions. Each question must have exactly 4 valid options and a correct answer."
    });
}

        if (!name || !birthday || !password) {
            return res.status(400).json({
                message: "Name, birthday and password are required"
            });
        }

        const strongPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

if (!strongPassword.test(password)) {
    return res.status(400).json({
        message: "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character."
    });
}
        const existingFriend = await Friend.findOne({
    name: name.trim(),
    adminId: req.admin.adminId
});

        if (existingFriend) {
            return res.status(409).json({
                message: "This friend name already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newFriend = new Friend({
    adminId: req.admin.adminId,
    name: name.trim(),
    birthday,
    password: hashedPassword,
    message,
    music: selectedMusic,
    questions
});

        await newFriend.save();

        res.status(201).json({
            message: "Friend registered successfully!",
            friend: {
                id: newFriend._id,
                name: newFriend.name,
                birthday: newFriend.birthday,
                message: newFriend.message,
                music: newFriend.music
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed"
        });
    }
});


// Get All Friends (Admin Only)
router.get("/", verifyAdmin, async (req, res) => {
    try {
       const friends = await Friend.find({
    adminId: req.admin.adminId
}).select("-password");

        res.json(friends);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch friends"
        });
    }
});


// Update Friend (Admin Only)
router.put("/:id", verifyAdmin, async (req, res) => {
    try {
        const { name, birthday, message, music, questions } = req.body;

const allowedMusic = ["classic", "piano", "party", "cheerful", "none"];

if (music !== undefined && !allowedMusic.includes(music)) {
    return res.status(400).json({
        message: "Invalid music selection."
    });
}
if (questions !== undefined && !validateQuestions(questions)) {
    return res.status(400).json({
        message: "Invalid quiz questions. Each question must have exactly 4 valid options and a correct answer."
    });
}

        const updatedFriend = await Friend.findOneAndUpdate(
    {
        _id: req.params.id,
        adminId: req.admin.adminId
    },
    {
        name,
        birthday,
        message,
        ...(music !== undefined ? { music } : {}),
        ...(questions !== undefined ? { questions } : {})
    },
    { new: true, runValidators: true }
).select("-password");

        if (!updatedFriend) {
            return res.status(404).json({
                message: "Friend not found"
            });
        }

        res.json({
            message: "Friend updated successfully!",
            friend: updatedFriend
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update friend"
        });
    }
});


// Reset Friend Password (Admin Only)
router.put("/:id/password", verifyAdmin, async (req, res) => {
    try {
        const { newPassword } = req.body;

        const strongPassword =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

        if (
            typeof newPassword !== "string" ||
            !strongPassword.test(newPassword)
        ) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        const friend = await Friend.findOneAndUpdate(
            {
                _id: req.params.id,
                adminId: req.admin.adminId
            },
            {
                $set: { password: hashedPassword },
                $inc: { tokenVersion: 1 }
            },
            { new: true }
        );

        if (!friend) {
            return res.status(404).json({
                message: "Friend not found."
            });
        }

        res.json({
            message: "Friend password reset successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to reset friend password."
        });
    }
});


// Delete Friend (Admin Only)
router.delete("/:id", verifyAdmin, async (req, res) => {
    try {
       const deletedFriend = await Friend.findOneAndDelete({
    _id: req.params.id,
    adminId: req.admin.adminId
});
        if (!deletedFriend) {
            return res.status(404).json({
                message: "Friend not found"
            });
        }

        res.json({
            message: "Friend deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete friend"
        });
    }
});

// Protected Friend Profile API
router.get("/profile", verifyFriend, async (req, res) => {
    try {
        const friend = await Friend.findById(
            req.friend.friendId
        ).select("-password");

        if (!friend) {
            return res.status(404).json({
                message: "Friend not found."
            });
        }

        res.json(friend);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load friend profile."
        });
    }
});

module.exports = router;
