
const jwt = require("jsonwebtoken");
const Friend = require("../models/Friend");

async function verifyFriend(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Friend login required."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "friend") {
            return res.status(403).json({
                message: "Friend access required."
            });
        }

        const friend = await Friend.findById(decoded.friendId);

        if (!friend) {
            return res.status(401).json({
                message: "Friend account not found."
            });
        }

        if (
            (decoded.tokenVersion ?? 0) !==
            (friend.tokenVersion ?? 0)
        ) {
            return res.status(401).json({
                message: "Session expired. Please login again."
            });
        }

        req.friend = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
}

module.exports = verifyFriend;
