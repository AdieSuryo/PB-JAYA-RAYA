import { prisma } from "../config/db.js";
import { TEST_DEFINITIONS } from "../modules/physical-test/physical-test.constants.js";

const SYSTEM_USER = "system";
const KODE_YANG_DIUPDATE = new Set(["VERTICAL_JUMP", "AGILITY", "SPRINT"]);
const SUMBER_LAMA = new Set(["lompatan", "waktu"]);

async function revisiAggregasiTesFisik() {
  try {
    for (const definition of TEST_DEFINITIONS) {
      if (!KODE_YANG_DIUPDATE.has(definition.kode)) continue;

      const rows = await prisma.mJenisTes.findMany({
        where: { kode: definition.kode },
      });

      for (const row of rows) {
        if (row.deletedAt) {
          console.log(`Dilewati (terhapus): ${definition.kode}`);
          continue;
        }

        const konfigurasi = row.konfigurasi || {};
        if (konfigurasi.agregasi) {
          console.log(`Dilewati (sudah agregasi): ${definition.kode}`);
          continue;
        }
        if (!SUMBER_LAMA.has(konfigurasi.parameterSumber)) {
          console.log(`Dilewati (konfigurasi berubah): ${definition.kode}`);
          continue;
        }

        await prisma.mJenisTes.update({
          where: { uidJenisTes: row.uidJenisTes },
          data: {
            deskripsi: definition.deskripsi,
            parameterSchema: definition.parameterSchema,
            konfigurasi: definition.konfigurasi,
            updatedBy: SYSTEM_USER,
          },
        });

        console.log(`Diperbarui: ${definition.kode}`);
      }
    }

    console.log("Revisi agregasi tes fisik selesai.");
  } catch (error) {
    console.error("Gagal revisi agregasi tes fisik:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

revisiAggregasiTesFisik();
