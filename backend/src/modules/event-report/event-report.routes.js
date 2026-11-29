import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validation.middleware.js";
import {
  fetchEventReportController,
  fetchEventReportsController,
  fetchPetugasOptionsController,
  saveEventReportController,
} from "./event-report.controller.js";
import {
  eventReportListSchema,
  saveReportSchema,
} from "./event-report.validation.js";

const router = express.Router();

router.get(
  "/",
  protect("event-report:read"),
  validate(eventReportListSchema, "query"),
  fetchEventReportsController,
);

router.get(
  "/:uidPertandingan/petugas-options",
  protect("event-report:manage"),
  fetchPetugasOptionsController,
);

router.put(
  "/:uidPertandingan",
  protect("event-report:manage"),
  validate(saveReportSchema),
  saveEventReportController,
);

router.get(
  "/:uidPertandingan",
  protect("event-report:read"),
  fetchEventReportController,
);

export default router;
