import dotenv from "dotenv";
import express from "express";
import connectDB from "./config/Database.js";
import registerRoute from "./route/register.route.js";
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
connectDB();
app.use(express.json());
app.use("/api", registerRoute);
app.get("/", (req, res) => {
    res.send("API is running...");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
