import { Router } from "express";
import { riskCheck } from "../controllers/riskController.js";

const router = Router();

router.post("/risk-check", riskCheck);

export default router;
