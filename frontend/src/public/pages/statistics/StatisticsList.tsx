import { formatStatisticValue, type PublicStatistic } from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';
export function StatisticsList({ items }: { items: PublicStatistic[] }) {
  if (!items.length) return null;
  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2">
      {items.map((stat) => (
        <article key={stat.slug} className="rounded-lg border border-line p-6">
          <Heading level={2}>{stat.label}</Heading>
          <p className="mt-4 text-lg font-semibold text-brand">
            {formatStatisticValue(stat.value, stat.decimalPlaces)} {stat.unit}
          </p>
          <p className="mt-3 text-sm text-muted">
            {stat.periodStart} – {stat.periodEnd}
          </p>
          <p className="mt-3 text-muted">{stat.qualifier}</p>
          <p className="mt-3 text-sm text-muted">Source: {stat.sourceLabel}</p>
        </article>
      ))}
    </div>
  );
}
