import type { PublicPartner } from '@longwing/shared';
import type { CSSProperties } from 'react';

export function Partners({ items }: { items: PublicPartner[] }) {
  if (!items.length) return null;
  const repetitions = Math.max(1, Math.ceil(6 / items.length));
  const loopItems = Array.from({ length: repetitions }, () => items).flat();
  const renderPartners = (duplicate = false) =>
    loopItems.map((partner, index) => {
      const repeated = index >= items.length;
      const hidden = duplicate || repeated;
      const logo = (
        <>
          <img
            src={`/api/v1/media/${partner.logoId}`}
            alt={hidden ? '' : `${partner.name} logo`}
            width={160}
            height={60}
          />
        </>
      );
      return (
        <li
          key={`${duplicate ? 'duplicate' : 'primary'}-${partner.slug}-${index}`}
          aria-hidden={hidden}
        >
          {partner.website ? (
            <a
              href={partner.website}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={hidden ? -1 : undefined}
            >
              {logo}
            </a>
          ) : (
            <div>{logo}</div>
          )}
        </li>
      );
    });
  return (
    <section className="home-partners" aria-labelledby="home-partners-title">
      <div className="site-container home-partners-layout">
        <div className="home-partners-heading">
          <p className="eyebrow">BUSINESS RELATIONSHIPS</p>
          <p className="text-sm md:text-base mt-3">Organizations connected with our work</p>
        </div>
        <div className="home-partner-marquee">
          <div
            className="home-partner-track"
            style={
              {
                '--partner-scroll-duration': `${Math.max(24, loopItems.length * 4)}s`,
              } as CSSProperties
            }
          >
            <ul className="home-partner-list">{renderPartners()}</ul>
            <ul className="home-partner-list" aria-hidden="true">
              {renderPartners(true)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
