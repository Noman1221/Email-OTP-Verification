import express from "express";
import { isVerifiedUser, registerUser } from "../controller/register.controller.js";
const router = express.Router();
router.post("/register", registerUser);
router.post("/verify", isVerifiedUser);

export default router;