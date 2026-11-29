import { Quote } from 'lucide-react';
import { resolveFileUrl } from '../../athlete/constants';

export default function TechnicalEvaluationCard({ evaluator, catatan }) {
  const fotoUrl = resolveFileUrl(evaluator?.foto);
  const nama = evaluator?.nama || 'Pengguna';

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-bold uppercase tracking-wide text-brand">
        Technical Evaluation
      </h3>
      <div className="rounded-xl border border-line bg-white p-4 md:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand/40 bg-brand-light">
            {fotoUrl ? (
              <img
                src={fotoUrl}
                alt={nama}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-bold text-brand">
                {nama.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-bold text-ink">{nama}</p>
            <p className="text-xs font-semibold text-muted">
              {evaluator?.jabatan || '-'}
            </p>
          </div>
          <Quote className="ml-auto h-6 w-6 flex-shrink-0 text-brand/30" />
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink">
          {catatan?.trim() || 'Belum ada catatan evaluasi untuk babak ini.'}
        </p>
      </div>
    </section>
  );
}
