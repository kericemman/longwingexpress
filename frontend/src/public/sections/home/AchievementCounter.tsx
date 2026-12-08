import { formatStatisticValue, type PublicStatistic } from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';

function StatisticValue({ statistic }: { statistic: PublicStatistic }) {
  const displayed = formatStatisticValue(statistic.value, statistic.decimalPlaces);
  return (
    <span className="achievement-number">
      <span aria-hidden="true">{displayed}</span>
      <span className="achievement-unit" aria-hidden="true">
        {statistic.unit}
      </span>
    </span>
  );
}

export function AchievementCounter({ items }: { items: PublicStatistic[] }) {
  if (!items.length) return null;

  return (
    <section className="achievement-counter" aria-labelledby="achievement-counter-title">
      <div className="site-container achievement-counter-layout">
        <div className="achievement-counter-intro">
          <p className="eyebrow">LONG WING EXPRESS IN NUMBERS</p>
          <Heading id="achievement-counter-title" className="mt-3">
            Progress backed by documented performance.
          </Heading>
        </div>

        <div className="achievement-counter-grid">
          {items.slice(0, 4).map((statistic) => (
            <article className="achievement-counter-item" key={statistic.slug}>
              <StatisticValue statistic={statistic} />
              <p className="text-sm font-medium">{statistic.label}</p>
              <p className="achievement-period">
                {statistic.periodStart} – {statistic.periodEnd}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
