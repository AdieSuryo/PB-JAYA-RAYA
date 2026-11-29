import Joi from "joi";
import { JABATAN_PETUGAS } from "./event-report.constants.js";

const validateSource = (value, helpers) => {
  if (value.uidPelatih && value.uidOfficial) {
    return helpers.error("any.invalid");
  }
  if (
    !value.uidPelatih &&
    !value.uidOfficial &&
    !String(value.nama || "").trim()
  ) {
    return helpers.error("any.invalid");
  }
  return value;
};

export const eventReportListSchema = Joi.object({
  search: Joi.string().trim().allow(""),
  status: Joi.string().valid("aktif", "selesai", "semua"),
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
});

const petugasItemSchema = Joi.object({
  uidPelatih: Joi.string().allow(null, "").default(null),
  uidOfficial: Joi.string().allow(null, "").default(null),
  nama: Joi.string().trim().max(100).allow("", null).default(""),
  jabatan: Joi.string()
    .valid(...JABATAN_PETUGAS)
    .required()
    .messages({
      "any.only": "Jabatan petugas tidak valid",
      "any.required": "Jabatan petugas wajib dipilih",
    }),
})
  .custom(validateSource, "sumber petugas")
  .messages({
    "any.invalid":
      "Pilih satu pelatih/official, atau isi nama petugas manual",
  });

export const saveReportSchema = Joi.object({
  petugas: Joi.array().items(petugasItemSchema).max(100).default([]),
  kesimpulan: Joi.string().max(20000).allow("").required().messages({
    "string.max": "Kesimpulan maksimal 20000 karakter",
    "any.required": "Kesimpulan wajib diisi",
    "string.base": "Kesimpulan harus berupa teks",
  }),
});
