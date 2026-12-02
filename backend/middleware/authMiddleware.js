import jwt from "jsonwebtoken";
import User from "../model/User.js";

export const authMiddleware = async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. Token required"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const user = await User.findById(decoded.id)
            .select("-password");

        if (!user || user.tokenVersion !== decoded.tokenVersion) {
            return res.status(401).json({
                message: "Invalid user or token"
            });
        }

        req.user = user;

        next();

    } catch (error) {

        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};


export const authorizeRoles = (...roles) => {

    return (req, res, next) => {

        if (!req.user || !roles.includes(req.user.role)) {

            return res.status(403).json({
                message: "Access denied. Insufficient permissions"
            });
        }

        next();
    };
};