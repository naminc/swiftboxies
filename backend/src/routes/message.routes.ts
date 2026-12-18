import { Router } from "express";
import {
  getMessage,
  patchMessageRead,
  removeMessage
} from "../controllers/message.controller";
import { mutationLimiter } from "../middlewares/rate-limit";
import { requireAdmin } from "../middlewares/require-admin";

const router = Router();

router.get("/:id", getMessage);
router.patch("/:id/read", requireAdmin, patchMessageRead);
router.delete("/:id", requireAdmin, mutationLimiter, removeMessage);

export default router;
