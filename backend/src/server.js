import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import { connectDB, disconnectDB } from "./config/db.js";
import authRoutes from "./modules/auth/auth.routes.js";
import athleteRoutes from "./modules/athlete/athlete.routes.js";
import coachRoutes from "./modules/coach/coach.routes.js";
import officialRoutes from "./modules/official/official.routes.js";
import pelatihOfficialRoutes from "./modules/pelatih-official/pelatih-official.routes.js";
import sektorRoutes from "./modules/sektor/sektor.routes.js";
import userRoutes from "./modules/user-management/user-management.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

dotenv.config();

const app = express();

// middleware
app.use(express.json());
app.use(
  cors({
    // Izinkan localhost DAN semua domain yang berakhiran vercel.app
    origin: function (origin, callback) {
      if (!origin || origin.includes("localhost") || origin.includes("vercel.app")) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET));

// static files for local uploads
// CATATAN: di Vercel ini tidak akan berfungsi permanen.
// Hanya dipertahankan agar tidak error saat development lokal.
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// routes
app.use("/user", userRoutes);
app.use("/auth", authRoutes);
app.use("/athlete", athleteRoutes);
app.use("/coach", coachRoutes);
app.use("/official", officialRoutes);
app.use("/pelatih-official", pelatihOfficialRoutes);
app.use("/sektor", sektorRoutes);

// error handler
app.use(errorHandler);

// Koneksi DB: dipanggil sekali, tidak blocking startup Vercel.
// Kalau gagal, biarkan request yang error daripada process.exit(1).
connectDB().catch((err) => {
  console.error("Gagal connect DB saat startup:", err.message);
});

// PENTING: jangan pakai app.listen() di Vercel.
// Cukup export default app, Vercel yang akan menjalankannya sebagai function.
export default app;