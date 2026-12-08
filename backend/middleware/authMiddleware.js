
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

async function verifyAdmin(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Please login first."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (
            decoded.role !== "admin" ||
            !mongoose.Types.ObjectId.isValid(decoded.adminId)
        ) {
            return res.status(403).json({
                message: "Valid admin account required."
            });
        }

        const admin = await Admin.findById(decoded.adminId).select("_id");

        if (!admin) {
            return res.status(401).json({
                message: "Admin account no longer exists. Please login again."
            });
        }

        req.admin = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
}

module.exports = verifyAdmin;
