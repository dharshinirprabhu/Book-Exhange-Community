import express from "express";
import User from "../model/User.js";

import {
    authMiddleware,
    authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();


// GET OWN PROFILE

router.get("/profile", authMiddleware, (req, res) => {

    res.status(200).json({
        message: "Profile fetched successfully",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role
        }
    });
});


// GET ALL USERS - ADMIN ONLY

router.get(
    "/",
    authMiddleware,
    authorizeRoles("admin"),
    async (req, res) => {

        try {

            const users = await User.find()
                .select("-password -tokenVersion");

            res.status(200).json(users);

        } catch (error) {

            res.status(500).json({
                message: "Unable to fetch users"
            });
        }
    }
);


// GET SINGLE USER - ADMIN ONLY

router.get(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    async (req, res) => {

        try {

            const user = await User.findById(req.params.id)
                .select("-password -tokenVersion");

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            res.status(200).json(user);

        } catch (error) {

            res.status(400).json({
                message: "Unable to fetch user"
            });
        }
    }
);


// UPDATE USER - ADMIN ONLY

router.put(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    async (req, res) => {

        try {

            const { name, email } = req.body;

            if (
                typeof name !== "string" ||
                typeof email !== "string" ||
                !name.trim() ||
                !email.trim()
            ) {
                return res.status(400).json({
                    message: "Name and email are required"
                });
            }

            const user = await User.findByIdAndUpdate(
                req.params.id,
                {
                    name: name.trim(),
                    email: email.trim().toLowerCase()
                },
                {
                    new: true,
                    runValidators: true
                }
            ).select("-password -tokenVersion");

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            res.status(200).json({
                message: "User updated successfully",
                user
            });

        } catch (error) {

            res.status(error.code === 11000 ? 409 : 400).json({
                message: error.code === 11000
                    ? "Email already registered"
                    : "Unable to update user"
            });
        }
    }
);


// DELETE USER - ADMIN ONLY

router.delete(
    "/:id",
    authMiddleware,
    authorizeRoles("admin"),
    async (req, res) => {

        try {

            if (req.params.id === req.user._id.toString()) {
                return res.status(400).json({
                    message: "You cannot delete your own account"
                });
            }

            const user = await User.findByIdAndDelete(
                req.params.id
            );

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            res.status(200).json({
                message: "User deleted successfully"
            });

        } catch (error) {

            res.status(400).json({
                message: "Unable to delete user"
            });
        }
    }
);

export default router;