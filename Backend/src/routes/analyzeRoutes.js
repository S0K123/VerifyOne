import { Router } from "express";
import { analyzeProductLink } from "../controllers/analyzeController.js";

const router = Router();

router.post("/analyze", analyzeProductLink);

export default router;
