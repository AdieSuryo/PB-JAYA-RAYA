import multer from "multer";
import { uploadToCloudinary, getOptimizedUrl } from "./cloudinary.js";
import { appError } from "./errorHandler.js";

// Multer menyimpan file di memory, lalu dikirim ke Cloudinary
export const cloudUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Peta folder Cloudinary mengikuti struktur direktori lokal sebelumnya
const FILE_FOLDERS = {
  atlet: {
    foto: "atlet/foto",
    fileSttbSd: "atlet/dokumen",
    fileKk: "atlet/dokumen",
    fileNisnOnline: "atlet/dokumen",
    fileAkteKelahiran: "atlet/dokumen",
  },
  pelatih: {
    foto: "pelatih/foto",
    fileSertifikasiKota: "pelatih/sertifikasi",
    fileSertifikasiProvinsi: "pelatih/sertifikasi",
    fileSertifikasiNasional: "pelatih/sertifikasi",
    fileSertifikasiBwf1: "pelatih/sertifikasi",
    fileSertifikasiBwf2: "pelatih/sertifikasi",
    fileSertifikasiSarjanaOlahraga: "pelatih/sertifikasi",
    fileSertifikasiMasterOlahraga: "pelatih/sertifikasi",
  },
  official: {
    foto: "official/foto",
  },
};

const normalizeFiles = (files) => {
  if (!files) return {};
  // Hasil multer.single() berupa file langsung, bukan array
  if (files.originalname) return { foto: [files] };
  return files;
};

// Upload semua file dan kembalikan peta field -> optimized secure URL
export const uploadFilesToCloudinary = async (files, entity) => {
  const entries = Object.entries(normalizeFiles(files)).filter(
    ([, list]) => Array.isArray(list) && list.length > 0,
  );

  if (entries.length === 0) return {};

  try {
    const uploaded = await Promise.all(
      entries.map(async ([field, list]) => {
        const folder = FILE_FOLDERS[entity]?.[field];

        if (!folder) {
          throw appError(`Konfigurasi folder upload untuk ${field} tidak ditemukan`, 500);
        }

        // Pola nama file: <field>-<timestamp>-<random> (tanpa ekstensi)
        const publicId = `${field}-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const result = await uploadToCloudinary(list[0].buffer, folder, publicId);

        return [field, getOptimizedUrl(result.public_id, result.resource_type)];
      }),
    );

    return Object.fromEntries(uploaded);
  } catch (error) {
    if (error.name === "AppError") throw error;
    throw appError("Gagal mengunggah berkas ke Cloudinary", 500);
  }
};
