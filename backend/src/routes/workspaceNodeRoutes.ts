import { Router } from "express";
import {
  createNodeHandler,
  getNodesHandler,
  reorderNodesHandler,
} from "../controllers/nodeController";

const router = Router({ mergeParams: true });

router.route("/").get(getNodesHandler).post(createNodeHandler);
router.patch("/reorder", reorderNodesHandler);

export default router;
