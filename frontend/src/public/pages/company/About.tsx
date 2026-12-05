import { ArrowRightIcon, ArrowUpRightIcon } from '@phosphor-icons/react';
import { siteImages } from '../../content/site-images';
import { Heading } from '../../../shared/ui/Heading';

export function About() {
  return (
    <>
      <section className="about-hero" aria-labelledby="about-title">
        <div className="site-container about-hero-grid">
          <div className="about-hero-copy">
            <nav className="about-breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">About us</span>
            </nav>
            <p className="about-kicker">ABOUT LONG WING EXPRESS</p>
            <Heading level={1} id="about-title" className="mt-4 text-white">
              Built on Experience. Growing Through Every Shipment.
            </Heading>
            <p className="about-hero-lead">
              Long Wing Express Limited was founded in Nairobi, Kenya, in 2023. But the experience
              behind the company goes back much further.
            </p>
            <p>
              Its founder and Managing Director, Charles Simiyu, brought more than 25 years of
              experience in aviation, air cargo, and logistics into the business.
            </p>
            <a className="button-primary mt-6 inline-flex" href="/api/v1/company-profile">
              Download Company Profile <ArrowUpRightIcon size={18} aria-hidden="true" />
            </a>
          </div>
          <figure className="about-hero-media rounded-xl" aria-hidden="false">
            <img
              src={siteImages['long-wing-express-sunset.png']}
              sizes="(min-width: 1024px) 48vw, 100vw"
              width={1672}
              height={941}
              alt="Illustration of a Long Wing Express-branded cargo aircraft being loaded at sunset"
              fetchPriority="high"
            />
          </figure>
        </div>
      </section>

      <section className="site-container about-section about-foundation">
        <header className="about-foundation-heading">
          <p className="eyebrow">THE FOUNDATION</p>
          <Heading className="mt-4">Experience Became the Foundation of Long Wing Express.</Heading>
        </header>
        <div className="about-foundation-layout rounded-xl">
          <figure className="about-founder-media">
            <img
              src={siteImages['founder-charles-simiyu.jpeg']}
              width={1170}
              height={1440}
              alt="Charles Simiyu, founder and Managing Director of Long Wing Express"
              loading="lazy"
            />
            <figcaption>
              <strong>Charles Simiyu</strong>
              <span>Founder &amp; Managing Director</span>
            </figcaption>
          </figure>
          <div className="about-foundation-copy">
            <p className="about-foundation-lead">
              Its founder and Managing Director, Charles Simiyu, brought more than 25 years of
              experience in aviation, air cargo, and logistics into the business.
            </p>
            <p>
              Over those years, Charles had developed a deep understanding of the demands placed on
              businesses moving goods across borders, from coordinating freight movements to
              navigating the operational complexities of aviation and humanitarian logistics.
            </p>
            <p className="about-emphasis">
              That experience became the foundation of Long Wing Express.
            </p>
            <p>
              The company brings together expertise in commercial aviation, freight forwarding, and
              humanitarian logistics to help businesses and organisations navigate their
              transportation requirements.
            </p>
            <p>
              And under Charles's leadership, the company continues to develop its place in the
              aviation and logistics industry.
            </p>

            <a className="about-text-link" href="/team">
              Meet our team <ArrowRightIcon size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="site-container about-section about-principles">
        <div className="about-principles-heading">
          <p className="text-sm text-yellow-500 font-medium">OUR PURPOSE</p>
          <Heading className="mt-4">Guided by a clear vision and mission.</Heading>
        </div>
        <div className="about-principles-grid">
          <article>
            <p className="eyebrow">VISION</p>
            <p>
              To foster a global network of innovative and sustainable logistics solutions aimed at
              excellence in transportation.
            </p>
          </article>
          <article>
            <p className="eyebrow">MISSION</p>
            <p>
              To leverage technology and expertise to deliver simplified logistics and transport
              solutions that meet clients' needs.
            </p>
          </article>
        </div>
      </section>

      <section className="about-growth" aria-labelledby="about-growth-title">
        <div className="site-container about-section">
          <div className="about-growth-heading">
            <div>
              <p className="eyebrow">A DOCUMENTED JOURNEY</p>
              <Heading id="about-growth-title" className="mt-4 text-white">
                From a First Reporting Year to a Growing Cargo Operation.
              </Heading>
            </div>
            <p>
              The company began operations in 2023, recording 41.35 tonnes of cargo in its first
              reporting year. What followed was a period of remarkable growth.
            </p>
          </div>
          <div className="about-growth-layout">
            <figure className="about-journey-illustration">
              <img
                src={siteImages['long-wing-cargo-network.png']}
                width={1448}
                height={1086}
                alt="Illustrated Long Wing Express cargo aircraft with historical cargo movements from Nairobi to Port Sudan, Juba, Mogadishu, N'Djamena and Bangkok"
                loading="lazy"
              />
            </figure>
            <div className="about-growth-copy">
              <p>
                In 2024, its documented annual cargo volume rose to 231.67 tonnes. By the end of
                2025, that figure had reached 316.37 tonnes.
              </p>
              <p>
                Across those three years, Long Wing Express recorded 589.39 tonnes of cargo,
                representing approximately 665% growth in annual cargo volume between 2023 and 2025.
              </p>
              <dl className="about-figures">
                <div>
                  <dt>2023</dt>
                  <dd>Year founded</dd>
                </div>
                <div>
                  <dt>589.39 tonnes</dt>
                  <dd>Documented cargo, 2023–2025</dd>
                </div>
                <div>
                  <dt>~665%</dt>
                  <dd>Growth in annual cargo volume, 2023–2025</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="about-working" aria-labelledby="about-working-title">
        <div className="site-container about-section">
          <header className="about-working-heading">
            <div>
              <p className="eyebrow">WORKING WITH LONG WING</p>
              <Heading id="about-working-title" className="mt-4">
                A Clear Path From Your Requirement to the Next Step.
              </Heading>
            </div>
          </header>
          <ol className="about-working-steps">
            <li>
              <span>01</span>
              <Heading level={3}>Share the requirement.</Heading>
              <p>
                Tell us about the cargo or aviation requirement, the origin and destination,
                preferred timing, and any special handling considerations.
              </p>
            </li>
            <li>
              <span>02</span>
              <Heading level={3}>We assess the details.</Heading>
              <p>
                Our team reviews the information and considers the relevant routing, handling,
                documentation, and transportation requirements.
              </p>
            </li>
            <li>
              <span>03</span>
              <Heading level={3}>Review the available arrangement.</Heading>
              <p>
                Where a suitable option is available, we share the proposed services, applicable
                charges, responsibilities, and requirements for proceeding.
              </p>
            </li>
            <li>
              <span>04</span>
              <Heading level={3}>Coordinate the agreed next steps.</Heading>
              <p>
                Once the quotation and arrangements are accepted, the responsible parties coordinate
                the agreed services and communicate the next steps.
              </p>
            </li>
          </ol>
          <div className="about-working-footnote">
            <a className="about-text-link" href="/request-quote">
              Tell us what needs to move <ArrowRightIcon size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="about-today">
        <div className="site-container about-section">
          <header className="about-today-heading">
            <div>
              <p className="eyebrow">LONG WING TODAY</p>
              <Heading className="mt-4">Cargo and Aviation Expertise Brought Together.</Heading>
            </div>
          </header>
          <div className="about-today-body">
            <div className="about-today-intro">
              <p>
                Today, Long Wing Express offers air freight, road logistics, air charter, airline
                representation, flight support, aircraft leasing, and transport consultancy
                services.
              </p>
              <p>
                The company brings together aviation and logistics experience to help businesses and
                organisations discuss suitable transportation arrangements.
              </p>
            </div>
            <nav className="about-today-services" aria-label="Long Wing services">
              {[
                ['/air-freight', 'Air freight'],
                ['/air-freight#cargo-solutions', 'Road logistics'],
                ['/air-charter', 'Air charter'],
                ['/airline-representation', 'Airline representation'],
                ['/flight-support', 'Flight support'],
                ['/aircraft-leasing', 'Aircraft leasing'],
                ['/transport-consultancy', 'Transport consultancy'],
              ].map(([href, label]) => (
                <a href={href} key={label}>
                  <span>{label}</span>
                  <ArrowUpRightIcon size={17} aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <section className="site-container about-section">
        <div className="about-final">
          <div>
            <p className="about-kicker">CARGO SOLUTIONS EVERYWHERE</p>
            <Heading className="mt-4 text-white">Long Wing Express Limited.</Heading>
            <p>
              Tell us what needs to move and where it needs to go. Our team will review the
              requirements and discuss the next step.
            </p>
          </div>
          <a className="button-primary" href="/request-quote">
            Request a Freight Quote <ArrowUpRightIcon size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
