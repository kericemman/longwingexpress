import { imageSrcSet } from '../../content/image-delivery';
import { siteImages } from '../../content/site-images';
import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { Heading } from '../../../shared/ui/Heading';
const destinations = [
  {
    region: 'East & Central Africa',
    image: siteImages['juba-city-photo.jpg'],
    imageAlt: 'View across Juba in East and Central Africa',
    places:
      'Bujumbura (BJM), Kigali (KGL), Kinshasa (FIH), Lubumbashi (FBM), Bunia (BUX), Juba (JUB), Entebbe (EBB), Dar es Salaam (DAR), Zanzibar (ZNZ), Moroni (HAH), Mogadishu (MGQ), Hargeisa (HGA).',
  },
  {
    region: 'West & Central Africa',
    image: siteImages['ndjamena-city-photo.jpg'],
    imageAlt: "View across N'Djamena in West and Central Africa",
    places:
      "Bangui (BGF), Bamako (BKO), Freetown (FNA), Accra (ACC), Monrovia (ROB), Ouagadougou (OUA), Abuja (ABV), Lagos (LOS), Yaoundé (NSI), N'Djamena (NDJ).",
  },
  {
    region: 'Southern Africa',
    image: siteImages['cargo-plane-photo.jpg'],
    imageAlt: 'Cargo aircraft representing Long Wing connections in Southern Africa',
    places: 'Johannesburg (JNB), Cape Town (CPT), Luanda (LAD), Maputo (MPM), Antananarivo (TNR).',
  },
  {
    region: 'North & Northeast Africa',
    image: siteImages['port-sudan-city-photo.jpg'],
    imageAlt: 'View across Port Sudan in North and Northeast Africa',
    places: 'Cairo (CAI), Port Sudan (PZU), Djibouti (JIB).',
  },
  {
    region: 'Middle East & Asia',
    image: siteImages['bangkok-city-photo.jpg'],
    imageAlt: 'Bangkok skyline representing Long Wing connections in Asia',
    places: 'Sharjah (SHJ), Bangkok (BKK), Manila (MNL), Kabul (KBL).',
  },
];
export function Destinations() {
  const destinationList = useRef<HTMLUListElement>(null);
  const [activeDestination, setActiveDestination] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  function showDestination(index: number) {
    const list = destinationList.current;
    const card = list?.children[index] as HTMLElement | undefined;
    if (!list || !card) return;
    list.scrollTo({ left: card.offsetLeft - list.offsetLeft, behavior: 'smooth' });
    setActiveDestination(index);
  }

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 639px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mobile.matches || reducedMotion.matches || carouselPaused) return;
    const timer = window.setInterval(() => {
      setActiveDestination((current) => {
        const next = (current + 1) % destinations.length;
        const list = destinationList.current;
        const card = list?.children[next] as HTMLElement | undefined;
        if (list && card)
          list.scrollTo({ left: card.offsetLeft - list.offsetLeft, behavior: 'smooth' });
        return next;
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [carouselPaused]);

  return (
    <section
      className="cargo-experience-section"
      id="destinations"
      aria-labelledby="destinations-title"
    >
      <div className="site-container py-10 md:py-15">
        <div className="cargo-experience-heading">
          <div>
            <p className="eyebrow">DESTINATIONS & CARGO EXPERIENCE</p>
            <Heading id="destinations-title" className="mt-4 max-w-xl">
              From Nairobi to Destinations Across Africa and Beyond.
            </Heading>
          </div>
          <div>
            <p className="leading-relaxed text-muted">
              Our cargo records include shipments involving major African markets and international
              destinations.
            </p>
            <p className="mt-3 leading-relaxed text-muted">
              Between 2023 and 2025, Long Wing Express recorded cargo movements from Nairobi to
              destinations including:
            </p>
          </div>
        </div>
        <div className="cargo-experience-network">
          <ul
            className="cargo-destination-grid"
            aria-label="Historical cargo destinations"
            ref={destinationList}
            onPointerDown={() => setCarouselPaused(true)}
            onPointerUp={() => setCarouselPaused(false)}
            onFocus={() => setCarouselPaused(true)}
            onBlur={() => setCarouselPaused(false)}
            onScroll={(event) => {
              const list = event.currentTarget;
              if (list.clientWidth)
                setActiveDestination(Math.round(list.scrollLeft / list.clientWidth));
            }}
          >
            {destinations.map(({ region, places, image, imageAlt }, index) => (
              <li className={`cargo-destination-card cargo-destination-${index + 1}`} key={region}>
                <img
                  className="cargo-city-image"
                  src={image}
                  srcSet={imageSrcSet(image)}
                  sizes="(min-width: 1024px) 600px, (min-width: 640px) 50vw, 100vw"
                  alt={imageAlt}
                  width={1200}
                  height={900}
                  loading="lazy"
                />
                <Heading level={3} className="cargo-region-title text-white">
                  {region}
                </Heading>
                <div className="cargo-region-destinations">
                  <p>{places}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="cargo-destination-pagination" aria-label="Choose a destination slide">
            {destinations.map(({ region }, index) => (
              <button
                type="button"
                key={region}
                aria-label={`Show ${region}`}
                aria-current={activeDestination === index ? 'true' : undefined}
                onClick={() => showDestination(index)}
              />
            ))}
          </div>
        </div>

        <div className="cargo-destination-cta">
          <div>
            <Heading level={3}>
              Need to move cargo to one of these destinations or somewhere else?
            </Heading>
            <p className="mt-3 max-w-3xl leading-relaxed text-muted">
              Tell us the origin, destination, and shipment requirements so our team can assess the
              available options.
            </p>
          </div>
          <a href="/request-quote" className="cargo-destination-link">
            Enquire About Your Destination <ArrowUpRightIcon size={20} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
