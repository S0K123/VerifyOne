import { Router } from "express";
import { chatAboutProduct } from "../controllers/chatController.js";

const router = Router();

router.post("/chat", chatAboutProduct);

export default router;
