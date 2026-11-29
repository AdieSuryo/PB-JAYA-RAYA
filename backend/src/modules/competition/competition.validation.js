import Joi from "joi";
import { isEndDateBeforeStart } from "../../utils/matchDate.js";

const LEVEL_VALUES = ["Nasional", "Internasional"];

export const createCompetitionSchema = Joi.object({
  namaPertandingan: Joi.string().trim().max(150).required().messages({
    "string.empty": "Nama pertandingan wajib diisi",
    "string.max": "Nama pertandingan maksimal 150 karakter",
    "any.required": "Nama pertandingan wajib diisi",
  }),
  tanggalMulai: Joi.date().iso().required().messages({
    "date.base": "Tanggal mulai harus berformat YYYY-MM-DD",
    "any.required": "Tanggal mulai wajib diisi",
  }),
  tanggalBerakhir: Joi.date().iso().required().messages({
    "date.base": "Tanggal berakhir harus berformat YYYY-MM-DD",
    "any.required": "Tanggal berakhir wajib diisi",
  }),
  levelPertandingan: Joi.string()
    .valid(...LEVEL_VALUES)
    .required()
    .messages({
      "any.only": "Level pertandingan harus Nasional atau Internasional",
      "any.required": "Level pertandingan wajib diisi",
    }),
  lokasiPertandingan: Joi.string().trim().max(150).allow("", null).default(""),
})
  .custom((value, helpers) => {
    if (isEndDateBeforeStart(value.tanggalMulai, value.tanggalBerakhir)) {
      return helpers.error("any.invalid");
    }
    return value;
  }, "competition date range")
  .messages({
    "any.invalid": "Tanggal berakhir tidak boleh sebelum tanggal mulai",
  });

export const updateCompetitionSchema = Joi.object({
  namaPertandingan: Joi.string().trim().max(150),
  tanggalMulai: Joi.date().iso(),
  tanggalBerakhir: Joi.date().iso(),
  levelPertandingan: Joi.string().valid(...LEVEL_VALUES),
  lokasiPertandingan: Joi.string().trim().max(150).allow("", null),
})
  .min(1)
  .messages({
    "object.min": "Minimal harus ada 1 data yang dikirim untuk diupdate",
  });

export const competitionListSchema = Joi.object({
  search: Joi.string().trim().allow(""),
  level: Joi.string().valid(...LEVEL_VALUES),
  status: Joi.string().valid("aktif", "selesai", "semua"),
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
  sortBy: Joi.string().valid(
    "namaPertandingan",
    "tanggalMulai",
    "tanggalBerakhir",
    "levelPertandingan",
    "createdAt",
  ),
  sortOrder: Joi.string().valid("asc", "desc"),
});
