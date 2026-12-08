import { ArrowUpRightIcon, FilesIcon } from '@phosphor-icons/react';
import { formatStatisticValue, type PublicStatistic } from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';
export function TrackRecord({
  items,
  reportPath,
}: {
  items: PublicStatistic[];
  reportPath?: string;
}) {
  return (
    <section className="track-record" aria-labelledby="track-record-title">
      <div className="site-container py-12 md:py-20">
        <div className="track-record-heading">
          <div>
            <p className="eyebrow">OUR TRACK RECORD</p>
            <Heading id="track-record-title" className="mt-4 max-w-2xl text-white">
              Our Experience Is Documented in the Cargo We've Moved.
            </Heading>
          </div>
        </div>
        {items.length ? (
          <div className="track-record-grid">
            {items.map((stat) => (
              <article key={stat.slug} className="track-record-stat">
                <p className="track-record-value">
                  {formatStatisticValue(stat.value, stat.decimalPlaces)}
                  <span className={stat.unit.startsWith('%') ? 'track-unit-percent' : ''}>
                    {stat.unit}
                  </span>
                </p>
                <Heading level={3} className="sr-only">
                  {stat.label}
                </Heading>
                <p className="mt-3 text-sm">
                  {stat.periodStart} – {stat.periodEnd}
                </p>
                <p className="mt-4 leading-relaxed">{stat.qualifier}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-8">Published figures will appear here when available.</p>
        )}
        <div className="track-record-bottom">
          <p className="max-w-2xl text-sm leading-relaxed">
            Figures represent historical cargo activity for the reporting periods shown, not
            guaranteed delivery performance or future capacity.
          </p>
          {reportPath ? (
            <a className="track-report-link" href={reportPath}>
              <FilesIcon size={20} aria-hidden="true" />
              2023-2025 Perfomance Report
              <ArrowUpRightIcon size={18} aria-hidden="true" />
            </a>
          ) : (
            <div className="text-sm text-white/75">
              <FilesIcon size={20} aria-hidden="true" />
              <span>2023–2025 performance report not yet available.</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
