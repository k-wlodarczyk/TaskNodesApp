import { Router } from "express";
import {
  createNodeHandler,
  getNodesHandler,
  renameNodeHandler,
  reorderNodesHandler,
} from "../controllers/nodeController";

const router = Router();

router.route("/").get(getNodesHandler).post(createNodeHandler);
router.patch("/reorder", reorderNodesHandler);
router.patch("/:id", renameNodeHandler);

export default router;
