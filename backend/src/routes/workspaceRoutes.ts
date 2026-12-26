import { Router } from "express";
import {
  createWorkspaceHandler,
  getWorkspacesHandler,
  renameWorkspaceHandler,
} from "../controllers/workspaceController";

const router = Router();

router.route("/").get(getWorkspacesHandler).post(createWorkspaceHandler);
router.patch("/:id", renameWorkspaceHandler);

export default router;
