import { prisma } from "../../config/db.js";
import {
  dateOnlyToDatabaseDate,
  getJakartaTodayDatabaseDate,
} from "../../utils/matchDate.js";

const SORTABLE_FIELDS = [
  "namaPertandingan",
  "tanggalMulai",
  "tanggalBerakhir",
  "levelPertandingan",
  "createdAt",
];

const buildWhere = ({ search, level, status }) => {
  const today = getJakartaTodayDatabaseDate();
  const where = { deletedAt: null };

  if (search) {
    where.OR = [
      { namaPertandingan: { contains: search, mode: "insensitive" } },
      { lokasiPertandingan: { contains: search, mode: "insensitive" } },
    ];
  }

  if (level) where.levelPertandingan = level;

  if (status === "aktif") {
    where.tanggalBerakhir = { gte: today };
  } else if (status === "selesai") {
    where.tanggalBerakhir = { lt: today };
  }

  return where;
};

export const createCompetition = async (data, userUid) => {
  return prisma.mPertandingan.create({
    data: {
      namaPertandingan: data.namaPertandingan,
      tanggalMulai: dateOnlyToDatabaseDate(data.tanggalMulai),
      tanggalBerakhir: dateOnlyToDatabaseDate(data.tanggalBerakhir),
      levelPertandingan: data.levelPertandingan,
      lokasiPertandingan: data.lokasiPertandingan || "",
      createdBy: userUid,
      updatedBy: userUid,
    },
  });
};

export const findCompetitionByUid = async (uidPertandingan) => {
  return prisma.mPertandingan.findFirst({
    where: { uidPertandingan, deletedAt: null },
  });
};

export const getCompetitions = async (query = {}) => {
  const {
    search,
    level,
    status = "aktif",
    page = 1,
    limit = 9,
    sortBy,
    sortOrder,
  } = query;

  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 9));
  const safeStatus = ["aktif", "selesai", "semua"].includes(status)
    ? status
    : "aktif";

  const defaultSort =
    safeStatus === "selesai" ? "tanggalBerakhir" : "tanggalMulai";
  const defaultOrder = safeStatus === "selesai" ? "desc" : "asc";
  const orderField = SORTABLE_FIELDS.includes(sortBy) ? sortBy : defaultSort;
  const orderDir = sortOrder === "asc" || sortOrder === "desc"
    ? sortOrder
    : defaultOrder;

  const where = buildWhere({
    search,
    level,
    status: safeStatus,
  });

  const today = getJakartaTodayDatabaseDate();

  const [data, totalItems, total, aktif, mendatang, berlangsung, selesai] =
    await Promise.all([
      prisma.mPertandingan.findMany({
        where,
        orderBy: { [orderField]: orderDir },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
      prisma.mPertandingan.count({ where }),
      prisma.mPertandingan.count({ where: { deletedAt: null } }),
      prisma.mPertandingan.count({
        where: { deletedAt: null, tanggalBerakhir: { gte: today } },
      }),
      prisma.mPertandingan.count({
        where: { deletedAt: null, tanggalMulai: { gt: today } },
      }),
      prisma.mPertandingan.count({
        where: {
          deletedAt: null,
          tanggalMulai: { lte: today },
          tanggalBerakhir: { gte: today },
        },
      }),
      prisma.mPertandingan.count({
        where: { deletedAt: null, tanggalBerakhir: { lt: today } },
      }),
    ]);

  return {
    data,
    meta: {
      totalItems,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(totalItems / safeLimit) || 1,
    },
    summary: {
      total,
      aktif,
      mendatang,
      berlangsung,
      selesai,
    },
  };
};

export const updateCompetition = async (uidPertandingan, data, userUid) => {
  return prisma.mPertandingan.update({
    where: { uidPertandingan },
    data: {
      ...data,
      ...(data.lokasiPertandingan !== undefined
        ? { lokasiPertandingan: data.lokasiPertandingan || "" }
        : {}),
      tanggalMulai:
        data.tanggalMulai !== undefined
          ? dateOnlyToDatabaseDate(data.tanggalMulai)
          : undefined,
      tanggalBerakhir:
        data.tanggalBerakhir !== undefined
          ? dateOnlyToDatabaseDate(data.tanggalBerakhir)
          : undefined,
      updatedBy: userUid,
    },
  });
};

export const softDeleteCompetition = async (uidPertandingan, userUid) => {
  return prisma.mPertandingan.update({
    where: { uidPertandingan },
    data: {
      deletedAt: new Date(),
      deletedBy: userUid,
      updatedBy: userUid,
    },
  });
};
