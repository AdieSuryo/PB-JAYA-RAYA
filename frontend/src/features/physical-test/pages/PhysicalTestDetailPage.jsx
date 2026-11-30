import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Loader2,
  Users,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { ROLES } from "../../../constants/role";
import { physicalTestApi } from "../api/physical-test.api";
import { GENDER_LABEL, formatTanggal } from "../constants";
import TestInputModal from "../components/TestInputModal";

export default function PhysicalTestDetailPage() {
  const { uidPeriodeTes } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role;
  const canInput =
    role === ROLES.ADMIN ||
    role === ROLES.MANAJEMEN ||
    role === ROLES.PELATIH ||
    role === ROLES.OFFICIAL;

  const [period, setPeriod] = useState(null);
  const [tests, setTests] = useState([]);
  const [athletes, setAthletes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalTest, setModalTest] = useState(null);
  const [modalAthlete, setModalAthlete] = useState(null);

  const loadPeriod = useCallback(async () => {
    const res = await physicalTestApi.fetchPeriod(uidPeriodeTes);
    return res.data.data;
  }, [uidPeriodeTes]);

  const loadAthletes = useCallback(async () => {
    const res = await physicalTestApi.fetchPeriodAthletes(uidPeriodeTes);
    return res.data.data.data;
  }, [uidPeriodeTes]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError("");
      try {
        const [periodData, testsData, athleteData] = await Promise.all([
          loadPeriod(),
          physicalTestApi.fetchTests(),
          loadAthletes(),
        ]);
        if (cancelled) return;
        setPeriod(periodData);
        setTests(testsData.data.data.data);
        setAthletes(athleteData);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Gagal memuat detail periode tes.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loadPeriod, loadAthletes]);

  const refresh = useCallback(async () => {
    const [athleteData, periodData] = await Promise.all([
      loadAthletes(),
      loadPeriod(),
    ]);
    setAthletes(athleteData);
    setPeriod(periodData);
  }, [loadAthletes, loadPeriod]);

  const openInput = (test) => {
    setModalTest(test);
    setModalAthlete(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-muted">
        <Loader2 className="w-5 h-5 animate-spin" />
        Memuat periode tes...
      </div>
    );
  }

  if (!period) {
    return (
      <div className="bg-surface px-4 md:px-6 py-6">
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || "Periode tes tidak ditemukan."}
        </div>
        <button
          type="button"
          onClick={() => navigate("/tes-fisik")}
          aria-label="Kembali ke Tes Fisik"
          className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Kembali ke Tes Fisik</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 bg-surface px-4 md:px-6 py-6">
      <button
        type="button"
        onClick={() => navigate("/tes-fisik")}
        aria-label="Kembali ke Tes Fisik"
        className="flex items-center gap-1 self-start text-sm font-semibold text-brand hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="hidden sm:inline">Kembali</span>
      </button>

      <div className="rounded-xl border border-line bg-white p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-brand">
              Periode {period.periode} • {period.tahun}
            </span>
            <h1 className="mt-1 text-xl md:text-2xl font-bold text-ink">
              Tes Fisik {GENDER_LABEL[period.jenisKelamin]}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
            <span className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              {formatTanggal(period.tanggalPelaksanaan)}
            </span>
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {athletes.length} atlet
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold text-ink">Jenis Tes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {tests.map((test) => {
            const subTestsAktif = (test.subTesList || []).filter(
              (subTest) => subTest.aktif,
            );
            const bisaDiinput =
              canInput && (!test.butuhSubTes || subTestsAktif.length > 0);

            return (
 <button
  key={test.uidJenisTes}
  type="button"
  disabled={!bisaDiinput}
  onClick={() => openInput(test)}
  className="group relative flex h-full min-h-[136px] flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-4.5 text-left shadow-xs transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:hover:border-brand/50 enabled:hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:bg-surface/50 disabled:opacity-60"
>
  {/* Header: Ikon dengan soft tint, Judul tegas, & Pill satuan yang kalem */}
  <div className="flex items-start justify-between gap-3">
    <div className="min-w-0 space-y-1.5">
      <h3 className="line-clamp-2 text-[15px] font-bold leading-snug tracking-tight text-ink transition-colors group-enabled:group-hover:text-brand">
        {test.nama}
      </h3>

      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-muted ring-1 ring-inset ring-line/80">
          {test.satuan ? `Satuan: ${test.satuan}` : 'Tanpa satuan'}
        </span>
      </div>
    </div>

    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand/8 text-brand ring-1 ring-inset ring-brand/15 transition-all duration-200 group-enabled:group-hover:scale-105 group-enabled:group-hover:bg-brand group-enabled:group-hover:text-white group-disabled:bg-surface group-disabled:text-muted group-disabled:ring-line">
      <ClipboardList className="h-4 w-4" />
    </div>
  </div>

  {/* Footer: Tata letak seragam untuk semua jenis tes */}
  <div className="flex items-center justify-between gap-3 border-t border-line/60 pt-3 text-xs">
    <span className="truncate font-medium text-ink/70">
      {test.butuhSubTes
        ? subTestsAktif.length > 0
          ? `${subTestsAktif.length} sub-tes • ${subTestsAktif.map((s) => s.nama).join(', ')}`
          : 'Belum ada sub-tes aktif'
        : bisaDiinput
          ? 'Input hasil tes'
          : 'Tidak tersedia'}
    </span>

    <span
      aria-hidden="true"
      className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-semibold text-muted transition-all duration-200 group-enabled:group-hover:translate-x-0.5 group-enabled:group-hover:bg-brand/10 group-enabled:group-hover:text-brand"
    >
      →
    </span>
  </div>
</button>

            );
          })}
        </div>
      </section>

      <TestInputModal
        open={Boolean(modalTest)}
        onClose={() => {
          setModalTest(null);
          setModalAthlete(null);
        }}
        period={period}
        test={modalTest}
        tests={tests}
        athletes={athletes}
        initialAthlete={modalAthlete}
        initialSubTes=""
        onSaved={refresh}
      />
    </div>
  );
}
