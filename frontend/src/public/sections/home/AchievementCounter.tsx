import { useEffect, useRef, useState } from 'react';
import { formatStatisticValue, type PublicStatistic } from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';

function AnimatedValue({ statistic }: { statistic: PublicStatistic }) {
  const target = Number(statistic.value);
  const [value, setValue] = useState(0);
  const element = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!Number.isFinite(target) || !element.current) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setValue(target);
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        const started = performance.now();
        const duration = 1200;
        const animate = (now: number) => {
          const progress = Math.min((now - started) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(target * eased);
          if (progress < 1) frame = requestAnimationFrame(animate);
        };
        frame = requestAnimationFrame(animate);
        observer.disconnect();
      },
      { threshold: 0.3 },
    );
    observer.observe(element.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target]);

  const displayed =
    value === target
      ? formatStatisticValue(statistic.value, statistic.decimalPlaces)
      : new Intl.NumberFormat('en-KE', {
          minimumFractionDigits: statistic.decimalPlaces,
          maximumFractionDigits: statistic.decimalPlaces,
        }).format(value);

  return (
    <span
      ref={element}
      className="achievement-number"
      aria-label={`${formatStatisticValue(statistic.value, statistic.decimalPlaces)} ${statistic.unit}`}
    >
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
              <AnimatedValue statistic={statistic} />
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
