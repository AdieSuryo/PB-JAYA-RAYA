import {
  ROUND_ORDER,
  SECTOR_META,
  sortRounds,
} from "../match-report/match-report.constants.js";

export { ROUND_ORDER, sortRounds };

export const SECTOR_ORDER = [
  "TPA",
  "TRA",
  "TTA",
  "TPI",
  "TRI",
  "TTI",
  "GPA",
  "GRA",
  "GTA",
  "GPI",
  "GRI",
  "GTI",
  "GRC",
  "GTC",
];

export const JABATAN_PETUGAS = [
  "Pelatih",
  "Official",
  "Manager",
  "Wasit",
];

export const ROUND_BAGAN = {
  R512: 512,
  R256: 256,
  R128: 128,
  R64: 64,
  R32: 32,
  R16: 16,
  QF: 8,
  SF: 4,
  FINAL: 2,
};

export const MATRIX_COLUMNS = [
  { key: "qual", label: "Qual" },
  { key: "r128", label: "R 128" },
  { key: "r64", label: "R 64" },
  { key: "r32", label: "R 32" },
  { key: "r16", label: "R 16" },
  { key: "qf", label: "QF" },
  { key: "sf", label: "SF" },
  { key: "final", label: "Final" },
  { key: "juara", label: "Juara" },
];

export const ROUND_TO_MARK = {
  R128: "r128",
  R64: "r64",
  R32: "r32",
  R16: "r16",
  QF: "qf",
  SF: "sf",
  FINAL: "final",
};

export const REKAP_DEFINITIONS = [
  { kode: "JUARA", label: "Juara", medali: "Emas" },
  { kode: "FINAL", label: "Final", medali: "Perak" },
  { kode: "SF", label: "Semifinal", medali: "Perunggu" },
  { kode: "QF", label: "Perempat Final", medali: null },
  { kode: "R16", label: "16 Besar", medali: null },
  { kode: "R32", label: "32 Besar", medali: null },
  { kode: "R64", label: "64 Besar", medali: null },
  { kode: "R128", label: "128 Besar", medali: null },
  { kode: "R256_KE_ATAS", label: "256 ke atas", medali: null },
];

export const getSektorLabel = (sektor) =>
  SECTOR_META[sektor]?.label || sektor;

export const getEarliestRound = (rounds = []) => {
  const sorted = sortRounds(rounds);
  return sorted.length ? sorted[0] : null;
};

export const getRoundBagan = (rounds = [], entryCount = 0) => {
  const earliest = getEarliestRound(rounds);
  if (earliest && ROUND_BAGAN[earliest.babak]) {
    return ROUND_BAGAN[earliest.babak];
  }

  return 2 ** Math.ceil(Math.log2(Math.max(2, entryCount)));
};
