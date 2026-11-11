import { Router } from "express";
import {
  createNodeHandler,
  getNodesHandler,
  renameNodeHandler,
} from "../controllers/nodeController";

const router = Router();

router.route("/").get(getNodesHandler).post(createNodeHandler);
router.patch("/:id", renameNodeHandler);

export default router;
