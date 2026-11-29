import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validation.middleware.js";
import {
  addCompetitionController,
  deleteCompetitionController,
  editCompetitionController,
  fetchCompetitionsController,
} from "./competition.controller.js";
import {
  competitionListSchema,
  createCompetitionSchema,
  updateCompetitionSchema,
} from "./competition.validation.js";

const router = express.Router();

router.get(
  "/",
  protect("competition:read"),
  validate(competitionListSchema, "query"),
  fetchCompetitionsController,
);

router.post(
  "/",
  protect("admin:competition:manage"),
  validate(createCompetitionSchema),
  addCompetitionController,
);

router.patch(
  "/:id",
  protect("admin:competition:manage"),
  validate(updateCompetitionSchema),
  editCompetitionController,
);

router.delete(
  "/:id",
  protect("admin:competition:manage"),
  deleteCompetitionController,
);

export default router;
