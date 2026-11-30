import { appError } from "../../utils/errorHandler.js";
import { toDateOnlyString } from "../../utils/matchDate.js";
import { MODE_HITUNG, OPERATOR_AMBANG } from "./physical-test.constants.js";

const toNumber = (value, label) => {
  if (value === null || value === undefined || value === "") {
    throw appError(`${label} wajib diisi`, 400);
  }

  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw appError(`${label} harus berupa angka`, 400);
  }

  return number;
};

const readParameter = (parameter, key) =>
  toNumber(parameter?.[key], `Parameter ${key}`);

const getThresholdSource = (test, subTest) => {
  const konfigurasi = subTest?.konfigurasi || test?.konfigurasi || {};
  if (konfigurasi.parameterSumber) return konfigurasi.parameterSumber;

  const schema = subTest?.parameterSchema || test?.parameterSchema || [];
  if (Array.isArray(schema) && schema.length > 0) return schema[0].key;

  throw appError("Konfigurasi parameter tes tidak valid", 500);
};

export const calculateAgeAtDate = (tanggalLahir, tanggalPelaksanaan) => {
  const birth = toDateOnlyString(tanggalLahir);
  const reference = toDateOnlyString(tanggalPelaksanaan);

  if (!birth || !reference) {
    throw appError("Tanggal lahir atau tanggal pelaksanaan tidak valid", 400);
  }

  const [birthYear, birthMonth, birthDay] = birth.split("-").map(Number);
  const [refYear, refMonth, refDay] = reference.split("-").map(Number);

  let age = refYear - birthYear;
  const belumUlangTahun =
    refMonth < birthMonth ||
    (refMonth === birthMonth && refDay < birthDay);

  if (belumUlangTahun) age -= 1;
  return age;
};

const aggregateValues = (agregasi, parameter) => {
  const fields = Array.isArray(agregasi?.fields) ? agregasi.fields : [];
  if (!fields.length) {
    throw appError("Konfigurasi agregasi tes belum diatur", 500);
  }

  const values = fields.map((field) => readParameter(parameter, field));

  if (agregasi.mode === "MAX") return Math.max(...values);
  if (agregasi.mode === "MIN") return Math.min(...values);
  if (agregasi.mode === "AVERAGE") {
    const total = values.reduce((sum, value) => sum + value, 0);
    return Number((total / values.length).toFixed(2));
  }

  throw appError("Mode agregasi tes tidak dikenal", 500);
};

const evaluateThreshold = (test, subTest, parameter) => {
  const konfigurasi = subTest?.konfigurasi || test?.konfigurasi || {};
  if (konfigurasi.agregasi) {
    return aggregateValues(konfigurasi.agregasi, parameter);
  }

  const key = getThresholdSource(test, subTest);
  return readParameter(parameter, key);
};

const evaluateLookup = (test, subTest, parameter) => {
  const konfigurasi = subTest?.konfigurasi || test?.konfigurasi || {};
  const keys = Array.isArray(konfigurasi.kunci) ? konfigurasi.kunci : [];
  const tabel = Array.isArray(konfigurasi.tabel) ? konfigurasi.tabel : [];

  if (!keys.length || !tabel.length) {
    throw appError("Tabel konversi tes belum diatur", 500);
  }

  const row = tabel.find((item) =>
    keys.every(
      (key) => Number(item[key]) === readParameter(parameter, key),
    ),
  );

  if (!row) {
    throw appError("Kombinasi parameter tidak ditemukan pada tabel konversi", 400);
  }

  return toNumber(row.nilai, "Nilai tabel konversi");
};

const evaluateFormula = (test, subTest, parameter) => {
  const konfigurasi = subTest?.konfigurasi || test?.konfigurasi || {};
  const sumberNilai = konfigurasi.sumberNilai;
  let basis;

  if (sumberNilai === "PARAMETER") {
    basis = toNumber(
      parameter?.[konfigurasi.parameterSumber],
      `Parameter ${konfigurasi.parameterSumber || "nilai"}`,
    );
  } else if (sumberNilai === "JARAK_SHUTTLE") {
    const jarakPerShuttle = toNumber(
      konfigurasi.jarakPerShuttle ?? 40,
      "Jarak per shuttle",
    );
    const modeInput = konfigurasi.pilihanInput
      ? parameter?.[konfigurasi.pilihanInput]
      : null;

    if (
      konfigurasi.pilihanInput &&
      modeInput === konfigurasi.modeTotalShuttle
    ) {
      basis =
        toNumber(parameter?.totalShuttle, "Total shuttle") * jarakPerShuttle;
    } else {
      const level = toNumber(parameter?.level, "Level");
      const shuttle = toNumber(parameter?.shuttle, "Shuttle");
      const tabel = Array.isArray(konfigurasi.tabelJarak)
        ? konfigurasi.tabelJarak
        : [];

      const index = tabel.findIndex((row) => Number(row.level) === level);
      if (index < 0) {
        throw appError(`Level ${level} tidak ada pada tabel jarak`, 400);
      }

      const current = tabel[index];
      const maksimalShuttle = toNumber(
        current.shuttles,
        `Jumlah shuttle level ${level}`,
      );
      if (shuttle > maksimalShuttle) {
        throw appError(
          `Shuttle level ${level} maksimal ${maksimalShuttle}`,
          400,
        );
      }

      const sebelumnya =
        index > 0 ? toNumber(tabel[index - 1].kumulatif, "Jarak kumulatif") : 0;
      basis = sebelumnya + shuttle * jarakPerShuttle;
    }
  } else {
    throw appError("Sumber nilai formula belum diatur", 500);
  }

  const koefisien = toNumber(konfigurasi.koefisien, "Koefisien formula");
  const konstanta = toNumber(konfigurasi.konstanta, "Konstanta formula");
  let nilai = basis * koefisien + konstanta;

  if (konfigurasi.pembulatan !== undefined && konfigurasi.pembulatan !== null) {
    const digit = Number(konfigurasi.pembulatan);
    if (Number.isInteger(digit) && digit >= 0 && digit <= 4) {
      nilai = Number(nilai.toFixed(digit));
    }
  }

  return nilai;
};

export const evaluateParameter = ({ test, subTest, parameter }) => {
  const mode = subTest?.mode || test?.mode;

  if (!MODE_HITUNG.includes(mode)) {
    throw appError("Mode perhitungan tes belum diatur", 500);
  }

  if (mode === "THRESHOLD") {
    return evaluateThreshold(test, subTest, parameter);
  }

  if (mode === "LOOKUP") {
    return evaluateLookup(test, subTest, parameter);
  }

  return evaluateFormula(test, subTest, parameter);
};

export const resolveCategory = (ambang, nilai) => {
  if (!Array.isArray(ambang) || ambang.length === 0) {
    throw appError("Ambang penilaian belum diatur", 500);
  }

  for (const tier of ambang) {
    const operator = String(tier.operator || "").toUpperCase();

    if (!OPERATOR_AMBANG.includes(operator)) {
      throw appError(`Operator ambang tidak valid: ${tier.operator}`, 500);
    }

    if (operator === "ELSE") {
      return { kategori: tier.kategori, skor: tier.skor ?? null };
    }

    const threshold = Number(tier.nilai);
    if (!Number.isFinite(threshold)) {
      throw appError("Nilai ambang penilaian tidak valid", 500);
    }

    const cocok =
      (operator === ">=" && nilai >= threshold) ||
      (operator === ">" && nilai > threshold) ||
      (operator === "<=" && nilai <= threshold) ||
      (operator === "<" && nilai < threshold);

    if (cocok) {
      return { kategori: tier.kategori, skor: tier.skor ?? null };
    }
  }

  throw appError("Nilai tidak masuk kategori ambang mana pun", 500);
};

export const evaluateResult = ({ test, subTest, standard, parameter }) => {
  const nilai = evaluateParameter({ test, subTest, parameter });
  const { kategori, skor } = resolveCategory(standard.ambang, nilai);

  return { nilai, kategori, skor };
};
