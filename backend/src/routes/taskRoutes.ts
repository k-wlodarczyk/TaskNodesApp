import { Router } from "express";
import {
  createTaskHandler,
  deleteTaskHandler,
  getTasksHandler,
  reorderTasksHandler,
  updateTaskHandler,
} from "../controllers/taskController";

const router = Router();

router.route("/").get(getTasksHandler).post(createTaskHandler);
router.patch("/reorder", reorderTasksHandler);
router.route("/:id").patch(updateTaskHandler).delete(deleteTaskHandler);

export default router;
