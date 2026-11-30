import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import { controlClass } from '../../../components/common/formStyles';
import {
  GENDER_OPTIONS,
  PERIODE_OPTIONS,
  todayInputValue,
} from '../constants';

const EMPTY = {
  periode: 1,
  jenisKelamin: 'L',
  tanggalPelaksanaan: todayInputValue(),
};

export default function PeriodFormModal({
  open,
  onClose,
  onSubmit,
  initial,
  loading,
}) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    (async () => {
      setError('');
      setForm(
        initial
          ? {
              periode: initial.periode,
              jenisKelamin: initial.jenisKelamin,
              tanggalPelaksanaan: String(initial.tanggalPelaksanaan).slice(
                0,
                10,
              ),
            }
          : EMPTY,
      );
    })();
  }, [open, initial]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.tanggalPelaksanaan) {
      setError('Tanggal pelaksanaan wajib diisi.');
      return;
    }

    try {
      await onSubmit({
        ...form,
        periode: Number(form.periode),
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal menyimpan periode tes.',
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={initial ? 'Ubah Periode Tes' : 'Daftarkan Periode Tes'}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded border border-line text-sm font-semibold text-ink hover:bg-surface disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="submit"
            form="period-form"
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded bg-brand text-white text-sm font-bold hover:bg-brand-dark disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Simpan
          </button>
        </>
      }
    >
      <form id="period-form" onSubmit={submit} className="space-y-5">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <span className="block mb-2 text-sm font-semibold text-ink">
            Periode
          </span>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {PERIODE_OPTIONS.map((periode) => (
              <label
                key={periode}
                className={`flex min-w-[100px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-semibold cursor-pointer transition sm:px-4 ${
                  Number(form.periode) === periode
                    ? 'border-brand bg-brand/5 text-brand'
                    : 'border-line text-ink hover:bg-surface'
                }`}
              >
                <input
                  type="radio"
                  name="periode"
                  value={periode}
                  checked={Number(form.periode) === periode}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      periode: Number(e.target.value),
                    }))
                  }
                  className="accent-brand"
                />
                Periode {periode}
              </label>
            ))}
          </div>
        </div>

        <div>
          <span className="block mb-2 text-sm font-semibold text-ink">
            Jenis Kelamin
          </span>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {GENDER_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`flex min-w-[120px] flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-semibold cursor-pointer transition sm:px-4 ${
                  form.jenisKelamin === option.value
                    ? 'border-brand bg-brand/5 text-brand'
                    : 'border-line text-ink hover:bg-surface'
                }`}
              >
                <input
                  type="radio"
                  name="jenisKelamin"
                  value={option.value}
                  checked={form.jenisKelamin === option.value}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      jenisKelamin: e.target.value,
                    }))
                  }
                  className="accent-brand"
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="tanggalPelaksanaan"
            className="block mb-2 text-sm font-semibold text-ink"
          >
            Tanggal Pelaksanaan
          </label>
          <input
            id="tanggalPelaksanaan"
            type="date"
            value={form.tanggalPelaksanaan}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                tanggalPelaksanaan: e.target.value,
              }))
            }
            className={controlClass}
          />
          <p className="mt-1 text-xs text-muted">
            Tahun periode mengikuti tanggal pelaksanaan. Usia atlet dihitung
            pada tanggal ini.
          </p>
        </div>
      </form>
    </Modal>
  );
}
