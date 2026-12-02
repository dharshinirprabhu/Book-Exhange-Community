import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;


// MIDDLEWARE

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));


// ROUTES

app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);


// TEST ROUTE

app.get("/", (req, res) => {

    res.status(200).json({
        message: "Backend is running successfully"
    });
});


// DATABASE CONNECTION

const startServer = async () => {

    try {

        if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
            throw new Error("Missing environment variables");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {

            console.log(
                `Server running at http://localhost:${PORT}`
            );

        });

    } catch (error) {

        console.error("Server error:", error.message);
        process.exit(1);

    }
};

startServer();