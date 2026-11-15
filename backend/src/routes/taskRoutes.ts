import { Router } from "express";
import { createTaskHandler } from "../controllers/taskController";

const router = Router();

router.route("/").post(createTaskHandler);

export default router;
