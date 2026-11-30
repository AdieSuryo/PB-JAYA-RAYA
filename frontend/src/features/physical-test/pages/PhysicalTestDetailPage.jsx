import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Loader2,
  Users,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { ROLES } from '../../../constants/role';
import { physicalTestApi } from '../api/physical-test.api';
import { GENDER_LABEL, formatTanggal } from '../constants';
import TestInputModal from '../components/TestInputModal';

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
  const [error, setError] = useState('');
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
      setError('');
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
            err.response?.data?.message || 'Gagal memuat detail periode tes.',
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
          {error || 'Periode tes tidak ditemukan.'}
        </div>
        <button
          type="button"
          onClick={() => navigate('/tes-fisik')}
          className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Tes Fisik
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 bg-surface px-4 md:px-6 py-6">
      <button
        type="button"
        onClick={() => navigate('/tes-fisik')}
        className="flex items-center gap-1 self-start text-sm font-semibold text-brand hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali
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
                className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 text-left transition hover:border-brand/40 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-ink">
                      {test.nama}
                    </span>
                    <p className="text-xs text-muted mt-1">{test.satuan}</p>
                  </div>
                  <ClipboardList className="w-5 h-5 text-brand" />
                </div>

                {test.butuhSubTes && (
                  <p className="text-xs text-muted">
                    {subTestsAktif.map((subTest) => subTest.nama).join(' • ') ||
                      'Belum ada sub tes aktif'}
                  </p>
                )}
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
