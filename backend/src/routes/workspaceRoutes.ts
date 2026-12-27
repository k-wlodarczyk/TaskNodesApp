import { Router } from "express";
import {
  createWorkspaceHandler,
  getWorkspacesHandler,
  renameWorkspaceHandler,
} from "../controllers/workspaceController";
import workspaceNodeRoutes from "./workspaceNodeRoutes";

const router = Router();

router.use("/:workspaceId/nodes", workspaceNodeRoutes);
router.route("/").get(getWorkspacesHandler).post(createWorkspaceHandler);
router.patch("/:id", renameWorkspaceHandler);

export default router;
