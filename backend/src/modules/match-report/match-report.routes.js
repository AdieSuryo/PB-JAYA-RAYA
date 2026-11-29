import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validation.middleware.js";
import {
  addReportController,
  addReportRoundController,
  deleteReportRoundController,
  editReportRoundController,
  fetchAthleteReportDetailController,
  fetchAthleteReportsController,
  fetchReportDetailController,
  fetchReportsController,
} from "./match-report.controller.js";
import {
  createReportSchema,
  createRoundSchema,
  reportListSchema,
  updateRoundSchema,
} from "./match-report.validation.js";

const router = express.Router();

router.get(
  "/",
  protect("match-report:read"),
  validate(reportListSchema, "query"),
  fetchReportsController,
);

router.get(
  "/athlete/:uidAtlet",
  protect("match-report:read"),
  validate(reportListSchema, "query"),
  fetchAthleteReportsController,
);

router.post(
  "/athlete/:uidAtlet",
  protect("match-report:manage"),
  validate(createReportSchema),
  addReportController,
);

router.get(
  "/athlete/:uidAtlet/:uidHistori",
  protect("match-report:read"),
  fetchAthleteReportDetailController,
);

router.get(
  "/:uidHistori",
  protect("match-report:read"),
  fetchReportDetailController,
);

router.post(
  "/:uidHistori/round",
  protect("match-report:manage"),
  validate(createRoundSchema),
  addReportRoundController,
);

router.put(
  "/:uidHistori/round/:uidBabak",
  protect("match-report:manage"),
  validate(updateRoundSchema),
  editReportRoundController,
);

router.delete(
  "/:uidHistori/round/:uidBabak",
  protect("match-report:manage"),
  deleteReportRoundController,
);

export default router;
