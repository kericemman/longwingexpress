import {
  AirplaneIcon,
  ArrowUpRightIcon,
  ChartLineUpIcon,
  HandshakeIcon,
  MapPinLineIcon,
  WrenchIcon,
} from '@phosphor-icons/react';
import services from '../../content/services.json';
import { imageSrcSet } from '../../content/image-delivery';
import { siteImages } from '../../content/site-images';
import { Heading } from '../../../shared/ui/Heading';

const servicePresentation = [
  {
    image: siteImages['service-air-freight-freepik.jpg'],
    description:
      'Commercial, urgent and specialised cargo arrangements from Nairobi to destinations across Africa and beyond.',
    Icon: AirplaneIcon,
  },
  {
    image: siteImages['service-air-charter-freepik.jpg'],
    description:
      'Private, passenger, emergency and humanitarian charter options assessed around each journey.',
    Icon: MapPinLineIcon,
  },
  {
    image: siteImages['cargo-plane-photo.jpg'],
    description:
      'Local commercial representation and market development support aligned with an airline’s priorities.',
    Icon: HandshakeIcon,
  },
  {
    image: siteImages['urgent-cargo-photo.jpg'],
    description:
      'Ground handling, fuel coordination and operational support enquiries for aircraft operators.',
    Icon: WrenchIcon,
  },
  {
    image: siteImages['service-aircraft-leasing-freepik.jpg'],
    description:
      'Aircraft sourcing and leasing enquiries shaped around fleet, duration and operational requirements.',
    Icon: AirplaneIcon,
  },
  {
    image: siteImages['general-freight-photo.jpg'],
    description:
      'Practical aviation, logistics and business guidance for complex transport decisions.',
    Icon: ChartLineUpIcon,
  },
] as const;

export function OurServices() {
  return (
    <section className="freight-solutions" id="services" aria-labelledby="services-title">
      <div className="site-container py-12 md:py-20">
        <div className="freight-solutions-intro">
          <div>
            <p className="eyebrow">OUR SERVICES</p>
            <Heading id="services-title" className="mt-4 max-w-2xl">
              Cargo and Aviation Support Built Around Real Operational Needs.
            </Heading>
          </div>
          {/* <p className="max-w-xl leading-relaxed text-muted">
            Explore freight, charter, airline representation and operational services for
            businesses, aircraft operators and organisations in Kenya and beyond.
          </p> */}
        </div>

        <div className="freight-solutions-grid">
          {services.map((service, index) => {
            const presentation = servicePresentation[index]!;
            const Icon = presentation.Icon;
            return (
              <article className="freight-solution-card freight-image-card" key={service.path}>
                <img
                  className="freight-card-background"
                  src={presentation.image}
                  srcSet={imageSrcSet(presentation.image)}
                  sizes="(min-width: 1024px) 600px, (min-width: 640px) 50vw, 100vw"
                  alt=""
                  width={1000}
                  height={650}
                  loading="lazy"
                  aria-hidden="true"
                />
                <div className="freight-card-gradient" aria-hidden="true" />
                <div className="flex items-center justify-between gap-4">
                  <span className="freight-solution-icon">
                    <Icon size={28} weight="regular" aria-hidden="true" />
                  </span>
                  <span className="freight-solution-number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <Heading level={3} className="mt-6 freight-card-title">
                  {service.label}
                </Heading>
                <p className="mt-4 leading-relaxed freight-card-description">
                  {presentation.description}
                </p>
                <a className="freight-card-cta" href={service.path}>
                  Explore service<span className="sr-only">: {service.label}</span>
                  <ArrowUpRightIcon size={20} aria-hidden="true" />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
