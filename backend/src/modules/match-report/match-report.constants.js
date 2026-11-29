export const ROUND_ORDER = [
  "R512",
  "R256",
  "R128",
  "R64",
  "R32",
  "R16",
  "QF",
  "SF",
  "FINAL",
];

export const SECTOR_META = {
  GTC: {
    label: "Ganda Taruna Campuran",
    kelompokUsia: "U19",
    kategori: "Ganda",
    gender: "Campuran",
  },
  GRC: {
    label: "Ganda Remaja Campuran",
    kelompokUsia: "U17",
    kategori: "Ganda",
    gender: "Campuran",
  },
  GTI: {
    label: "Ganda Taruna Putri",
    kelompokUsia: "U19",
    kategori: "Ganda",
    gender: "Putri",
  },
  GRI: {
    label: "Ganda Remaja Putri",
    kelompokUsia: "U17",
    kategori: "Ganda",
    gender: "Putri",
  },
  GPI: {
    label: "Ganda Pemula Putri",
    kelompokUsia: "U15",
    kategori: "Ganda",
    gender: "Putri",
  },
  GTA: {
    label: "Ganda Taruna Putra",
    kelompokUsia: "U19",
    kategori: "Ganda",
    gender: "Putra",
  },
  GRA: {
    label: "Ganda Remaja Putra",
    kelompokUsia: "U17",
    kategori: "Ganda",
    gender: "Putra",
  },
  GPA: {
    label: "Ganda Pemula Putra",
    kelompokUsia: "U15",
    kategori: "Ganda",
    gender: "Putra",
  },
  TTI: {
    label: "Tunggal Taruna Putri",
    kelompokUsia: "U19",
    kategori: "Tunggal",
    gender: "Putri",
  },
  TRI: {
    label: "Tunggal Remaja Putri",
    kelompokUsia: "U17",
    kategori: "Tunggal",
    gender: "Putri",
  },
  TPI: {
    label: "Tunggal Pemula Putri",
    kelompokUsia: "U15",
    kategori: "Tunggal",
    gender: "Putri",
  },
  TTA: {
    label: "Tunggal Taruna Putra",
    kelompokUsia: "U19",
    kategori: "Tunggal",
    gender: "Putra",
  },
  TRA: {
    label: "Tunggal Remaja Putra",
    kelompokUsia: "U17",
    kategori: "Tunggal",
    gender: "Putra",
  },
  TPA: {
    label: "Tunggal Pemula Putra",
    kelompokUsia: "U15",
    kategori: "Tunggal",
    gender: "Putra",
  },
};

export const SECTOR_VALUES = Object.keys(SECTOR_META);
export const ROUND_VALUES = ROUND_ORDER;

export const sortRounds = (rounds = []) =>
  [...rounds].sort(
    (a, b) => ROUND_ORDER.indexOf(a.babak) - ROUND_ORDER.indexOf(b.babak),
  );

export const getLastRound = (rounds = []) => {
  const sorted = sortRounds(rounds);
  return sorted.length ? sorted[sorted.length - 1] : null;
};

export const getAvailableRounds = (rounds = []) => {
  const existing = new Set(rounds.map((round) => round.babak));
  const last = getLastRound(rounds);

  if (!last) return [...ROUND_ORDER];

  // Kalah atau walkover menutup babak berikutnya.
  if (last.hasil !== "Menang") return [];

  const lastIndex = ROUND_ORDER.indexOf(last.babak);
  return ROUND_ORDER.slice(lastIndex + 1).filter((round) => !existing.has(round));
};

export const getSectorMeta = (sector) => SECTOR_META[sector] || null;

export const expectedPartnerGender = (sector) =>
  SECTOR_META[sector]?.gender || null;

export const isDoublesSector = (sector) =>
  SECTOR_META[sector]?.kategori === "Ganda";
