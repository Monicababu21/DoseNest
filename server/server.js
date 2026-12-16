const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const protect = require("./middleware/authMiddleware");

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

connectDB();

app.get("/", (req, res) => {
    res.send("DoseNest API is Running");
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "DoseNest server is healthy"
    });
});

app.get("/api/auth/protected", protect, (req, res) => {
    res.json({
        message: "Access granted",
        userId: req.user.id
    });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/medicines", require("./routes/medicineRoutes"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});