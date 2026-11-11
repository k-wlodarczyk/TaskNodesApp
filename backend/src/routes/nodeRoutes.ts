import { Router } from "express";
import {
  createNodeHandler,
  getNodesHandler,
} from "../controllers/nodeController";

const router = Router();

router.route("/").get(getNodesHandler).post(createNodeHandler);

export default router;
