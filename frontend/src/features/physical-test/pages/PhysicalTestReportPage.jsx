import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  Printer,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { physicalTestApi } from '../api/physical-test.api';
import { GENDER_LABEL, formatNilai, formatTanggal } from '../constants';
import '../physical-test-report.css';

const EMPTY_CELL = '-';

const tanggalCetak = () =>
  new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export default function PhysicalTestReportPage() {
  const navigate = useNavigate();

  const [periods, setPeriods] = useState([]);
  const [uidPeriodeTes, setUidPeriodeTes] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState('');
  const [athletes, setAthletes] = useState([]);
  const [results, setResults] = useState([]);
  const [search, setSearch] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await physicalTestApi.fetchPeriods({ limit: 100 });
        const daftar = res.data.data.data || [];
        if (cancelled) return;
        setPeriods(daftar);
        setUidPeriodeTes((prev) => prev || daftar[0]?.uidPeriodeTes || '');
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Gagal memuat daftar periode tes.',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const periodOptions = useMemo(
    () =>
      periods.filter(
        (item) => !jenisKelamin || item.jenisKelamin === jenisKelamin,
      ),
    [periods, jenisKelamin],
  );

  const selectedPeriod =
    periodOptions.find((item) => item.uidPeriodeTes === uidPeriodeTes) ||
    periodOptions[0] ||
    null;
  const effectiveUid = selectedPeriod?.uidPeriodeTes || '';

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!effectiveUid) {
        setAthletes([]);
        setResults([]);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const [athleteRes, resultRes] = await Promise.all([
          physicalTestApi.fetchPeriodAthletes(effectiveUid),
          physicalTestApi.fetchPeriodResults(effectiveUid),
        ]);
        if (cancelled) return;
        setAthletes(athleteRes.data.data.data || []);
        setResults(resultRes.data.data.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Gagal memuat laporan tes fisik.',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [effectiveUid]);

  const resultMap = useMemo(() => {
    const map = new Map();
    for (const row of results) {
      const kode = row.jenisTes?.kode || '';
      const subKode = row.subTes?.kode || '';
      map.set(`${row.uidAtlet}|${kode}|${subKode}`, row);
    }
    return map;
  }, [results]);

  const reportRows = useMemo(() => {
    const ambil = (uidAtlet, kode, subKode = '', parameterKey = '') => {
      const row = resultMap.get(`${uidAtlet}|${kode}|${subKode}`);
      if (!row) return EMPTY_CELL;
      if (
        parameterKey &&
        row.parameter?.[parameterKey] !== undefined &&
        row.parameter?.[parameterKey] !== null &&
        row.parameter[parameterKey] !== ''
      ) {
        return formatNilai(row.parameter[parameterKey], row.jenisTes?.satuan);
      }
      return formatNilai(row.nilai, row.jenisTes?.satuan);
    };

    return athletes.map((athlete) => ({
      uidAtlet: athlete.uidAtlet,
      namaLengkap: athlete.namaLengkap,
      idPbsi: athlete.idPbsi,
      usia: athlete.usia,
      beep: ambil(athlete.uidAtlet, 'VO2MAX', 'BEEP'),
      yoyo: ambil(athlete.uidAtlet, 'VO2MAX', 'YOYO'),
      cooper: ambil(athlete.uidAtlet, 'VO2MAX', 'COOPER'),
      verticalJump1: ambil(
        athlete.uidAtlet,
        'VERTICAL_JUMP',
        '',
        'lompatan1',
      ),
      verticalJump2: ambil(
        athlete.uidAtlet,
        'VERTICAL_JUMP',
        '',
        'lompatan2',
      ),
      sitUp: ambil(athlete.uidAtlet, 'SIT_UP'),
      pushUp: ambil(athlete.uidAtlet, 'PUSH_UP'),
      backUp: ambil(athlete.uidAtlet, 'BACK_UP'),
      agilityKanan: ambil(athlete.uidAtlet, 'AGILITY', '', 'kanan'),
      agilityKiri: ambil(athlete.uidAtlet, 'AGILITY', '', 'kiri'),
      agilityBebas: ambil(athlete.uidAtlet, 'AGILITY', '', 'bebas'),
      sprint1: ambil(athlete.uidAtlet, 'SPRINT', '', 'waktu1'),
      sprint2: ambil(athlete.uidAtlet, 'SPRINT', '', 'waktu2'),
    }));
  }, [athletes, resultMap]);

  const filteredRows = reportRows.filter((row) => {
    const teks = `${row.namaLengkap || ''} ${row.idPbsi || ''}`.toLowerCase();
    if (search.trim() && !teks.includes(search.trim().toLowerCase())) {
      return false;
    }
    const batasBawah = minAge === '' ? null : Number(minAge);
    const batasAtas = maxAge === '' ? null : Number(maxAge);
    if (
      Number.isFinite(batasBawah) &&
      Number(row.usia) < batasBawah
    ) {
      return false;
    }
    if (
      Number.isFinite(batasAtas) &&
      Number(row.usia) > batasAtas
    ) {
      return false;
    }
    return true;
  });

  const resetFilter = () => {
    setSearch('');
    setMinAge('');
    setMaxAge('');
    setJenisKelamin('');
  };

  return (
    <div className="physical-report-page">
      <div className="physical-report-toolbar no-print">
        <button
          type="button"
          onClick={() => navigate('/tes-fisik')}
          className="physical-report-back"
        >
          <ArrowLeft size={16} />
          Kembali ke Tes Fisik
        </button>

        <div className="physical-report-heading">
          <div>
            <h1>Laporan Hasil Tes Fisik</h1>
            <p>Ringkasan performa fisik atlet per periode.</p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="physical-report-print"
          >
            <Printer size={15} />
            Cetak / Simpan PDF
          </button>
        </div>

        <div className="physical-report-filters">
          <div className="physical-report-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Cari nama atau ID PBSI..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="physical-report-select">
            <select
              value={jenisKelamin}
              onChange={(event) => setJenisKelamin(event.target.value)}
            >
              <option value="">Semua Kategori</option>
              <option value="L">Putra</option>
              <option value="P">Putri</option>
            </select>
            <ChevronDown size={15} />
          </div>

          <div className="physical-report-select">
            <select
              value={effectiveUid}
              onChange={(event) => setUidPeriodeTes(event.target.value)}
            >
              {periodOptions.map((item) => (
                <option key={item.uidPeriodeTes} value={item.uidPeriodeTes}>
                  Periode {item.periode} •{' '}
                  {GENDER_LABEL[item.jenisKelamin] || '-'} • {item.tahun}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((value) => !value)}
            className="physical-report-advanced-toggle"
          >
            <SlidersHorizontal size={14} />
            Filter Lanjutan
          </button>
        </div>

        {showAdvanced && (
          <div className="physical-report-advanced">
            <label>
              Usia Minimum
              <input
                type="number"
                min="0"
                placeholder="Usia minimum"
                value={minAge}
                onChange={(event) => setMinAge(event.target.value)}
              />
            </label>
            <label>
              Usia Maksimum
              <input
                type="number"
                min="0"
                placeholder="Usia maksimum"
                value={maxAge}
                onChange={(event) => setMaxAge(event.target.value)}
              />
            </label>
            <button type="button" onClick={resetFilter}>
              Reset Filter
            </button>
          </div>
        )}

        <p className="physical-report-count">
          {filteredRows.length} atlet pada laporan ini
        </p>
      </div>

      {error && (
        <div className="physical-report-error no-print">{error}</div>
      )}

      {loading ? (
        <div className="physical-report-loading no-print">
          Memuat laporan tes fisik...
        </div>
      ) : (
        <div className="physical-report-sheet">
          <header className="physical-report-doc-header">
            <div>
              <p className="physical-report-club">PB JAYA RAYA</p>
              <h2>Laporan Hasil Tes Fisik</h2>
            </div>
            <div className="physical-report-doc-meta">
              <p>
                Periode {selectedPeriod?.periode ?? '-'} •{' '}
                {GENDER_LABEL[selectedPeriod?.jenisKelamin] || '-'} •{' '}
                {selectedPeriod?.tahun ?? '-'}
              </p>
              <p>
                Pelaksanaan:{' '}
                {formatTanggal(selectedPeriod?.tanggalPelaksanaan)}
              </p>
              <p>Dicetak: {tanggalCetak()}</p>
            </div>
          </header>

          <div className="physical-report-table-wrap">
            <table className="physical-report-table">
              <thead>
                <tr>
                  <th rowSpan={2}>Nama Atlet</th>
                  <th rowSpan={2}>Usia</th>
                  <th colSpan={3}>VO2 Max</th>
                  <th colSpan={2}>Vertical Jump</th>
                  <th rowSpan={2}>Sit Up</th>
                  <th rowSpan={2}>Push Up</th>
                  <th rowSpan={2}>Back Up</th>
                  <th colSpan={3}>Agility</th>
                  <th colSpan={2}>Sprint</th>
                </tr>
                <tr>
                  <th>Beep</th>
                  <th>Yo-Yo</th>
                  <th>Cooper</th>
                  <th>1</th>
                  <th>2</th>
                  <th>Kanan</th>
                  <th>Kiri</th>
                  <th>Bebas</th>
                  <th>1</th>
                  <th>2</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.length > 0 ? (
                  filteredRows.map((row) => (
                    <tr key={row.uidAtlet}>
                      <td className="physical-report-name">
                        {row.namaLengkap || '-'}
                        <span>{row.idPbsi || '-'}</span>
                      </td>
                      <td>{row.usia}</td>
                      <td>{row.beep}</td>
                      <td>{row.yoyo}</td>
                      <td>{row.cooper}</td>
                      <td>{row.verticalJump1}</td>
                      <td>{row.verticalJump2}</td>
                      <td>{row.sitUp}</td>
                      <td>{row.pushUp}</td>
                      <td>{row.backUp}</td>
                      <td>{row.agilityKanan}</td>
                      <td>{row.agilityKiri}</td>
                      <td>{row.agilityBebas}</td>
                      <td>{row.sprint1}</td>
                      <td>{row.sprint2}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={15} className="physical-report-empty">
                      Tidak ada data laporan yang ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
