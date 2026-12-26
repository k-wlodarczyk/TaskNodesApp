import { Router } from "express";
import { renameNodeHandler } from "../controllers/nodeController";

const router = Router();

router.patch("/:id", renameNodeHandler);

export default router;
