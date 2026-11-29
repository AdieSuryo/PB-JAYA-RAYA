import { appError } from "../../utils/errorHandler.js";
import {
  isEndDateBeforeStart,
  toDateOnlyString,
} from "../../utils/matchDate.js";
import {
  createCompetition,
  findCompetitionByUid,
  getCompetitions,
  softDeleteCompetition,
  updateCompetition,
} from "./competition.repository.js";

const resolveStatus = (competition, today) => {
  const start = toDateOnlyString(competition.tanggalMulai);
  const end = toDateOnlyString(competition.tanggalBerakhir);

  if (end < today) return "Selesai";
  if (start > today) return "Akan Datang";
  return "Berlangsung";
};

const mapCompetition = (competition, today) => ({
  ...competition,
  status: resolveStatus(competition, today),
});

export const fetchCompetitions = async (query) => {
  const result = await getCompetitions(query);
  const today = toDateOnlyString(new Date());

  return {
    ...result,
    data: result.data.map((competition) => mapCompetition(competition, today)),
  };
};

export const addCompetition = async (data, userUid) => {
  if (isEndDateBeforeStart(data.tanggalMulai, data.tanggalBerakhir)) {
    throw appError("Tanggal berakhir tidak boleh sebelum tanggal mulai", 400);
  }

  const created = await createCompetition(data, userUid);
  return mapCompetition(created, toDateOnlyString(new Date()));
};

export const editCompetition = async (uidPertandingan, data, userUid) => {
  const existing = await findCompetitionByUid(uidPertandingan);
  if (!existing) {
    throw appError("Data pertandingan tidak ditemukan", 404);
  }

  const mergedStart = data.tanggalMulai ?? existing.tanggalMulai;
  const mergedEnd = data.tanggalBerakhir ?? existing.tanggalBerakhir;

  if (isEndDateBeforeStart(mergedStart, mergedEnd)) {
    throw appError("Tanggal berakhir tidak boleh sebelum tanggal mulai", 400);
  }

  const updated = await updateCompetition(uidPertandingan, data, userUid);
  return mapCompetition(updated, toDateOnlyString(new Date()));
};

export const deleteCompetition = async (uidPertandingan, userUid) => {
  const existing = await findCompetitionByUid(uidPertandingan);
  if (!existing) {
    throw appError("Data pertandingan tidak ditemukan", 404);
  }

  return softDeleteCompetition(uidPertandingan, userUid);
};
