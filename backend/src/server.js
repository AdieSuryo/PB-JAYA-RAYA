import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import { connectDB } from "./config/db.js";
import authRoutes from "./modules/auth/auth.routes.js";
import athleteRoutes from "./modules/athlete/athlete.routes.js";
import coachRoutes from "./modules/coach/coach.routes.js";
import officialRoutes from "./modules/official/official.routes.js";
import pelatihOfficialRoutes from "./modules/pelatih-official/pelatih-official.routes.js";
import sektorRoutes from "./modules/sektor/sektor.routes.js";
import userRoutes from "./modules/user-management/user-management.routes.js";
import competitionRoutes from "./modules/competition/competition.routes.js";
import matchReportRoutes from "./modules/match-report/match-report.routes.js";
import eventReportRoutes from "./modules/event-report/event-report.routes.js";
import physicalTestRoutes from "./modules/physical-test/physical-test.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

dotenv.config();

const app = express();s

// middleware
app.use(express.json());
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      process.env.FRONTEND_URL,
    ].filter(Boolean),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET));

// Legacy local uploads (deprecated): hanya untuk data lama yang masih
// menyimpan path /uploads/... di database. Upload baru memakai Cloudinary.
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

connectDB();

// routes
app.use("/user", userRoutes);
app.use("/auth", authRoutes);
app.use("/athlete", athleteRoutes);
app.use("/coach", coachRoutes);
app.use("/official", officialRoutes);
app.use("/pelatih-official", pelatihOfficialRoutes);
app.use("/sektor", sektorRoutes);
app.use("/competition", competitionRoutes);
app.use("/match-report", matchReportRoutes);
app.use("/event-report", eventReportRoutes);
app.use("/physical-test", physicalTestRoutes);

// error handler
app.use(errorHandler);

// Vercel serverless: cukup ekspor app, jangan app.listen
export default app;