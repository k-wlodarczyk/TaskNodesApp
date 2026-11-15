import { Router } from "express";
import {
  createTaskHandler,
  getTasksHandler,
} from "../controllers/taskController";

const router = Router();

router.route("/").get(getTasksHandler).post(createTaskHandler);

export default router;
