import { prisma } from "../config/db.js";
import {
  SUBTEST_DEFINITIONS,
  TEST_DEFINITIONS,
  buildDefaultStandards,
} from "../modules/physical-test/physical-test.constants.js";

const SYSTEM_USER = "system";

const ensureTest = async (definition) => {
  const existing = await prisma.mJenisTes.findFirst({
    where: { kode: definition.kode },
  });

  if (existing) {
    if (existing.deletedAt) {
      console.log(`Jenis tes dilewati (terhapus): ${definition.kode}`);
      return null;
    }
    console.log(`Jenis tes sudah ada: ${definition.kode}`);
    return existing;
  }

  const created = await prisma.mJenisTes.create({
    data: {
      ...definition,
      deskripsi: definition.deskripsi || null,
      parameterSchema: definition.parameterSchema ?? null,
      konfigurasi: definition.konfigurasi ?? null,
      createdBy: SYSTEM_USER,
      updatedBy: SYSTEM_USER,
    },
  });

  console.log(`Jenis tes dibuat: ${definition.kode}`);
  return created;
};

const ensureSubTest = async (definition, test) => {
  const existing = await prisma.mSubTes.findFirst({
    where: { uidJenisTes: test.uidJenisTes, kode: definition.kode },
  });

  if (existing) {
    if (existing.deletedAt) {
      console.log(`Sub tes dilewati (terhapus): ${definition.kode}`);
      return null;
    }
    console.log(`Sub tes sudah ada: ${definition.kode}`);
    return existing;
  }

  const created = await prisma.mSubTes.create({
    data: {
      uidJenisTes: test.uidJenisTes,
      kode: definition.kode,
      nama: definition.nama,
      mode: definition.mode,
      parameterSchema: definition.parameterSchema,
      konfigurasi: definition.konfigurasi ?? null,
      urutan: definition.urutan,
      aktif: definition.aktif,
      createdBy: SYSTEM_USER,
      updatedBy: SYSTEM_USER,
    },
  });

  console.log(`Sub tes dibuat: ${definition.kode}`);
  return created;
};

const ensureStandard = async (row, test, subTest) => {
  const existing = await prisma.mStandarTesFisik.findFirst({
    where: {
      uidJenisTes: test.uidJenisTes,
      uidSubTes: subTest?.uidSubTes || null,
      jenisKelamin: row.jenisKelamin,
      usiaMin: row.usiaMin,
      usiaMax: row.usiaMax,
      versi: row.versi,
    },
  });

  if (existing) return existing;

  return prisma.mStandarTesFisik.create({
    data: {
      uidJenisTes: test.uidJenisTes,
      uidSubTes: subTest?.uidSubTes || null,
      jenisKelamin: row.jenisKelamin,
      usiaMin: row.usiaMin,
      usiaMax: row.usiaMax,
      ambang: row.ambang,
      versi: row.versi,
      berlakuMulai: new Date(`${row.berlakuMulai}T00:00:00.000Z`),
      aktif: true,
      createdBy: SYSTEM_USER,
      updatedBy: SYSTEM_USER,
    },
  });
};

async function seedPhysicalTest() {
  try {
    const testMap = new Map();

    for (const definition of TEST_DEFINITIONS) {
      const test = await ensureTest(definition);
      if (test) testMap.set(definition.kode, test);
    }

    const subTestMap = new Map();

    for (const definition of SUBTEST_DEFINITIONS) {
      const test = testMap.get(definition.kodeTes);
      if (!test) continue;
      const subTest = await ensureSubTest(definition, test);
      if (subTest) {
        subTestMap.set(`${definition.kodeTes}:${definition.kode}`, subTest);
      }
    }

    let standardBaru = 0;

    for (const row of buildDefaultStandards()) {
      const test = testMap.get(row.kodeTes);
      if (!test) continue;

      const subTest = row.kodeSubTes
        ? subTestMap.get(`${row.kodeTes}:${row.kodeSubTes}`)
        : null;

      const before = await prisma.mStandarTesFisik.count({
        where: {
          uidJenisTes: test.uidJenisTes,
          uidSubTes: subTest?.uidSubTes || null,
          jenisKelamin: row.jenisKelamin,
          usiaMin: row.usiaMin,
          usiaMax: row.usiaMax,
          versi: row.versi,
        },
      });

      await ensureStandard(row, test, subTest);
      if (!before) standardBaru += 1;
    }

    console.log(`Standar tes baru: ${standardBaru}`);
    console.log("Seed tes fisik selesai.");
  } catch (error) {
    console.error("Gagal membuat data tes fisik:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

seedPhysicalTest();
