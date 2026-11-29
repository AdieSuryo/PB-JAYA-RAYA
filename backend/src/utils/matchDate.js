const JAKARTA_TIME_ZONE = "Asia/Jakarta";

const datePartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: JAKARTA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Mengembalikan tanggal kalender YYYY-MM-DD pada zona waktu Asia/Jakarta.
 * Dipakai agar status pertandingan tidak bergeser karena timezone server.
 */
export const toDateOnlyString = (value = new Date()) => {
  if (typeof value === "string") return value.slice(0, 10);
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return null;

  const parts = datePartsFormatter.formatToParts(value);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
};

export const getJakartaToday = () => toDateOnlyString(new Date());

/**
 * Prisma @db.Date memakai komponen tanggal tanpa jam. Simpan sebagai UTC
 * midnight agar PostgreSQL tidak menggeser tanggal.
 */
export const dateOnlyToDatabaseDate = (value) => {
  const dateOnly = toDateOnlyString(value);
  if (!dateOnly) return null;
  return new Date(`${dateOnly}T00:00:00.000Z`);
};

export const getJakartaTodayDatabaseDate = () =>
  dateOnlyToDatabaseDate(getJakartaToday());

export const isDateOnlyInRange = (value, start, end) => {
  const dateOnly = toDateOnlyString(value);
  const startOnly = toDateOnlyString(start);
  const endOnly = toDateOnlyString(end);

  if (!dateOnly || !startOnly || !endOnly) return false;
  return dateOnly >= startOnly && dateOnly <= endOnly;
};

export const isEndDateBeforeStart = (start, end) => {
  const startOnly = toDateOnlyString(start);
  const endOnly = toDateOnlyString(end);
  if (!startOnly || !endOnly) return false;
  return endOnly < startOnly;
};
