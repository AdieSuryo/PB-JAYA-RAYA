// Peta sektor pertandingan. `kelompokUsia` diturunkan dari sektor, bukan dari
// umur atlet saat ini. Backend memakai peta yang sama sebagai sumber kebenaran.
export const SECTOR_META = {
  GTC: {
    label: 'Ganda Taruna Campuran',
    kelompokUsia: 'U19',
    kategori: 'Ganda',
    gender: 'Campuran',
  },
  GRC: {
    label: 'Ganda Remaja Campuran',
    kelompokUsia: 'U17',
    kategori: 'Ganda',
    gender: 'Campuran',
  },
  GTI: {
    label: 'Ganda Taruna Putri',
    kelompokUsia: 'U19',
    kategori: 'Ganda',
    gender: 'Putri',
  },
  GRI: {
    label: 'Ganda Remaja Putri',
    kelompokUsia: 'U17',
    kategori: 'Ganda',
    gender: 'Putri',
  },
  GPI: {
    label: 'Ganda Pemula Putri',
    kelompokUsia: 'U15',
    kategori: 'Ganda',
    gender: 'Putri',
  },
  GTA: {
    label: 'Ganda Taruna Putra',
    kelompokUsia: 'U19',
    kategori: 'Ganda',
    gender: 'Putra',
  },
  GRA: {
    label: 'Ganda Remaja Putra',
    kelompokUsia: 'U17',
    kategori: 'Ganda',
    gender: 'Putra',
  },
  GPA: {
    label: 'Ganda Pemula Putra',
    kelompokUsia: 'U15',
    kategori: 'Ganda',
    gender: 'Putra',
  },
  TTI: {
    label: 'Tunggal Taruna Putri',
    kelompokUsia: 'U19',
    kategori: 'Tunggal',
    gender: 'Putri',
  },
  TRI: {
    label: 'Tunggal Remaja Putri',
    kelompokUsia: 'U17',
    kategori: 'Tunggal',
    gender: 'Putri',
  },
  TPI: {
    label: 'Tunggal Pemula Putri',
    kelompokUsia: 'U15',
    kategori: 'Tunggal',
    gender: 'Putri',
  },
  TTA: {
    label: 'Tunggal Taruna Putra',
    kelompokUsia: 'U19',
    kategori: 'Tunggal',
    gender: 'Putra',
  },
  TRA: {
    label: 'Tunggal Remaja Putra',
    kelompokUsia: 'U17',
    kategori: 'Tunggal',
    gender: 'Putra',
  },
  TPA: {
    label: 'Tunggal Pemula Putra',
    kelompokUsia: 'U15',
    kategori: 'Tunggal',
    gender: 'Putra',
  },
};

export const SECTOR_OPTIONS = Object.entries(SECTOR_META).map(
  ([value, meta]) => ({
    value,
    label: `${value} - ${meta.label}`,
    ...meta,
  }),
);

export const getSectorMeta = (sector) => SECTOR_META[sector] || null;

export const isDoublesSector = (sector) =>
  getSectorMeta(sector)?.kategori === 'Ganda';

// Urutan babak dari paling awal ke final. Dipakai untuk selector dan validasi
// babak berikutnya.
export const ROUNDS = [
  'R512',
  'R256',
  'R128',
  'R64',
  'R32',
  'R16',
  'QF',
  'SF',
  'FINAL',
];

export const ROUND_LABEL = {
  R512: 'Babak 512',
  R256: 'Babak 256',
  R128: 'Babak 128',
  R64: 'Babak 64',
  R32: 'Babak 32',
  R16: 'Babak 16',
  QF: 'Perempat Final',
  SF: 'Semi Final',
  FINAL: 'Final',
};

export const HASIL_STYLE = {
  Menang: 'bg-green-100 text-green-800',
  Kalah: 'bg-red-100 text-red-800',
  Walkover: 'bg-amber-100 text-amber-800',
};

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export const formatDate = (value) => {
  if (!value) return '-';
  const raw =
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)
      ? `${value.slice(0, 10)}T00:00:00`
      : value;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return dateFormatter.format(date);
};

export const formatDateRange = (start, end) => {
  if (!start && !end) return '-';
  if (!end || start === end) return formatDate(start);
  return `${formatDate(start)} - ${formatDate(end)}`;
};

export const toDateInputValue = (value) => {
  if (!value) return '';
  return String(value).slice(0, 10);
};

export const sortRounds = (rounds = []) =>
  [...rounds].sort(
    (a, b) => ROUNDS.indexOf(a.babak) - ROUNDS.indexOf(b.babak),
  );

export const getLastRound = (rounds = []) => {
  const sorted = sortRounds(rounds);
  return sorted.length ? sorted[sorted.length - 1] : null;
};

// Aturan: babak pertama bebas. Setelah itu hanya babak setelah babak terakhir.
export const getAvailableRounds = (rounds = []) => {
  const existing = new Set(rounds.map((round) => round.babak));
  const last = getLastRound(rounds);

  if (!last) return [...ROUNDS];

  return ROUNDS.slice(ROUNDS.indexOf(last.babak) + 1).filter(
    (round) => !existing.has(round),
  );
};

export const roundLabel = (round) => ROUND_LABEL[round] || round;
