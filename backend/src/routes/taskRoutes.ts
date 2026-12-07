import { Router } from "express";
import {
  createTaskHandler,
  getTasksHandler,
  updateTaskHandler,
} from "../controllers/taskController";

const router = Router();

router.route("/").get(getTasksHandler).post(createTaskHandler);
router.route("/:id").patch(updateTaskHandler);

export default router;
