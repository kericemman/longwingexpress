import { ArrowDownIcon, ArrowRightIcon, ArrowUpRightIcon, PlusIcon } from '@phosphor-icons/react';
import content from '../../content/air-freight.json';
import { imageSrcSet } from '../../content/image-delivery';
import { siteImages } from '../../content/site-images';
import { Heading } from '../../../shared/ui/Heading';

const cargoImages = [
  siteImages['general-freight-photo.jpg'],
  siteImages['temperature-cargo-photo.webp'],
  siteImages['urgent-cargo-photo.jpg'],
  siteImages['cargo-plane-photo.jpg'],
  siteImages['service-air-freight-freepik.jpg'],
] as const;

function QuoteLink({ children = 'Request a Freight Quote' }: { children?: string }) {
  return (
    <a className="button-primary" href="/request-quote">
      {children}
      <ArrowUpRightIcon size={18} aria-hidden="true" />
    </a>
  );
}

function FreightRouteIllustration() {
  return (
    <div className="airfreight-route-visual" aria-hidden="true">
      <svg viewBox="0 0 720 300" role="presentation">
        <path
          className="airfreight-route-grid"
          d="M0 74h720M0 150h720M0 226h720M120 0v300M360 0v300M600 0v300"
        />
        <path className="airfreight-route-line" d="M72 222C205 90 395 72 646 132" />
        <circle className="airfreight-route-point" cx="72" cy="222" r="9" />
        <circle className="airfreight-route-point" cx="646" cy="132" r="9" />
        <g className="airfreight-route-plane" transform="translate(350 103) rotate(-10)">
          <path d="M4 26 58 4c8-3 17-2 24 2l3 2-45 30 33 27-10 5-47-21-13 8-3-5 10-13L0 31l4-5Z" />
        </g>
      </svg>
      <span className="airfreight-route-origin">NAIROBI</span>
      <span className="airfreight-route-destination">DESTINATION</span>
      <div className="airfreight-route-note">
        <span>01</span>
        <p>Every route begins with the cargo details.</p>
      </div>
    </div>
  );
}

export function AirFreight() {
  return (
    <>
      <section className="airfreight-hero" aria-labelledby="airfreight-title">
        <div className="site-container airfreight-hero-grid">
          <div className="airfreight-hero-copy">
            <nav className="airfreight-breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Air Freight</span>
            </nav>
            <p className="airfreight-kicker">AIR FREIGHT · NAIROBI, KENYA</p>
            <Heading level={1} id="airfreight-title" className="mt-5 text-white">
              Air Freight Solutions Built Around Your Cargo Requirements.
            </Heading>
            <p className="airfreight-hero-lead">
              Commercial, urgent and specialised cargo arrangements from Nairobi to destinations
              across Africa and beyond.
            </p>
            <div className="airfreight-actions">
              <QuoteLink />
              <a className="airfreight-text-link" href="#cargo-solutions">
                Explore cargo solutions
                <ArrowDownIcon size={18} aria-hidden="true" />
              </a>
            </div>
            <ul className="airfreight-hero-signals" aria-label="Service approach">
              <li>
                <span>01</span>Cargo-specific assessment
              </li>
              <li>
                <span>02</span>Route and handling review
              </li>
              <li>
                <span>03</span>Clear next-step coordination
              </li>
            </ul>
          </div>
          <div className="airfreight-hero-photo">
            <img
              src="https://res.cloudinary.com/l5bjqmls/image/upload/v1792473954/WhatsApp_Image_2026-10-16_at_21.45.55.jpg"
              srcSet={imageSrcSet(siteImages['cargo-plane-photo.jpg'])}
              sizes="(min-width: 1024px) 50vw, 100vw"
              width={1600}
              height={1100}
              alt="Cargo aircraft on an airport apron; representative freight photography"
              fetchPriority="high"
            />
            <div className="airfreight-photo-panel">
              <span>STARTING POINT</span>
              <strong>Nairobi, Kenya</strong>
              <p>Tell us where the cargo needs to go.</p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="cargo-solutions"
        className="airfreight-section"
        aria-labelledby="cargo-solutions-title"
      >
        <div className="site-container">
          <div className="airfreight-section-heading">
            <div>
              <p className="eyebrow">CARGO SOLUTIONS</p>
              <Heading id="cargo-solutions-title" className="mt-4">
                What Are You Shipping?
              </Heading>
            </div>
            <p className="leading-relaxed text-muted">
              Different cargo requires different handling, documentation and transport planning.
              Start with the shipment, then we assess the suitable arrangements.
            </p>
          </div>
          <div className="airfreight-cargo-list">
            {content.cargo.map((item, index) => {
              const cargoImage = cargoImages[index] ?? cargoImages[0];
              return (
                <article
                  className={`airfreight-cargo-row airfreight-cargo-${index + 1}`}
                  key={item.title}
                >
                  <img
                    src={cargoImage}
                    srcSet={imageSrcSet(cargoImage)}
                    sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
                    alt=""
                    width={900}
                    height={620}
                    loading="lazy"
                    aria-hidden="true"
                  />
                  <div className="airfreight-cargo-overlay" aria-hidden="true" />
                  <span className="airfreight-number">{String(index + 1).padStart(2, '0')}</span>
                  <div className="airfreight-cargo-content">
                    <Heading level={3} className="text-white">
                      {item.title}
                    </Heading>
                    <p>{item.paragraphs[1]}</p>
                    <a href="/request-quote">
                      Discuss this cargo <ArrowUpRightIcon size={18} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="airfreight-support">
            <p className="eyebrow">BEYOND THE FLIGHT</p>
            <Heading level={3}>Support across the cargo journey.</Heading>
            <p>
              Customs facilitation, warehousing and distribution, temperature-controlled logistics,
              and road feeder services may be assessed according to the cargo and route.
            </p>
          </div>
        </div>
      </section>

      <section
        id="how-air-freight-works"
        className="airfreight-process"
        aria-labelledby="freight-process-title"
      >
        <div className="site-container airfreight-section">
          <div className="airfreight-process-intro">
            <div>
              <p className="eyebrow">HOW AIR FREIGHT WORKS</p>
              <Heading id="freight-process-title" className="mt-4">
                From Enquiry to Cargo Movement.
              </Heading>
              <p className="mt-5 max-w-xl leading-relaxed text-muted">
                We begin with the shipment facts, assess the requirements, and coordinate the agreed
                arrangements after your review.
              </p>
            </div>
            <FreightRouteIllustration />
          </div>
          <ol className="airfreight-steps">
            {content.steps.map((step, index) => (
              <li key={step.title}>
                <div className="airfreight-step-top">
                  <span className="airfreight-step-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {index < content.steps.length - 1 && (
                    <ArrowRightIcon size={18} aria-hidden="true" />
                  )}
                </div>
                <Heading level={3} className="mt-6">
                  {step.title}
                </Heading>
                <p className="mt-4 leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="freight-experience"
        className="airfreight-experience"
        aria-labelledby="freight-experience-title"
      >
        <div className="site-container airfreight-section airfreight-experience-grid">
          <div className="airfreight-experience-copy">
            <p className="airfreight-kicker">DOCUMENTED CARGO · 2023–2025</p>
            <Heading id="freight-experience-title" className="mt-4 text-white">
              Growth Recorded in Tonnes.
            </Heading>
            <p className="mt-5 leading-relaxed">
              Annual cargo volume increased across three consecutive reporting years as Long Wing
              Express developed its cargo business.
            </p>
            <div className="airfreight-total">
              <strong>589.39</strong>
              <span>
                tonnes documented
                <br />
                across 2023–2025
              </span>
            </div>
            <p className="airfreight-evidence-note">
              Historical operational performance. Figures are not a measure of delivery punctuality
              or future capacity.
            </p>
          </div>
          <figure className="airfreight-chart">
            <figcaption>Annual documented cargo volume</figcaption>
            <div className="airfreight-chart-bars" aria-hidden="true">
              {[
                { year: '2023', value: 41.35 },
                { year: '2024', value: 231.67 },
                { year: '2025', value: 316.37 },
              ].map((row) => (
                <div key={row.year}>
                  <span className="airfreight-chart-value">{row.value}t</span>
                  <span
                    className="airfreight-chart-bar"
                    style={{ height: `${Math.max(16, (row.value / 350) * 100)}%` }}
                  />
                  <span>{row.year}</span>
                </div>
              ))}
            </div>
            <table className="sr-only">
              <caption>Annual cargo volume in tonnes, 2023 to 2025</caption>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Tonnes</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>2023</th>
                  <td>41.35</td>
                </tr>
                <tr>
                  <th>2024</th>
                  <td>231.67</td>
                </tr>
                <tr>
                  <th>2025</th>
                  <td>316.37</td>
                </tr>
              </tbody>
            </table>
            <p>Source: Long Wing Express Cargo Performance Report, 2023–2025.</p>
            <p className="airfreight-chart-qualification">Historical operational performance.</p>
          </figure>
        </div>
      </section>

      <section
        id="air-freight-faqs"
        className="airfreight-faq-section"
        aria-labelledby="freight-faq-title"
      >
        <div className="site-container airfreight-section airfreight-faq-grid">
          <div className="airfreight-faq-intro">
            <p className="eyebrow">BEFORE YOU SHIP</p>
            <Heading id="freight-faq-title" className="mt-4">
              Questions Before You Ship?
            </Heading>
            <p className="mt-5 leading-relaxed text-muted">
              The right shipment details help us assess routing, handling and available options.
            </p>
            <a href="/request-quote" className="airfreight-inline-link">
              Start a freight enquiry <ArrowUpRightIcon size={18} aria-hidden="true" />
            </a>
          </div>
          <div className="airfreight-faq-list">
            {content.faqs.map((faq, index) => (
              <details
                className="airfreight-faq"
                key={faq.question}
                open={index === 0 ? true : undefined}
              >
                <summary>
                  <Heading level={3} className="faq-question-heading">
                    {faq.question}
                  </Heading>
                  <PlusIcon size={20} aria-hidden="true" />
                </summary>
                <div>
                  {faq.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="mt-3 leading-relaxed text-muted">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="request-freight-quote" className="site-container airfreight-section">
        <div className="airfreight-final">
          <div>
            <p className="airfreight-final-eyebrow">YOUR NEXT SHIPMENT</p>
            <Heading className="mt-4 text-white">Have Cargo Ready to Move?</Heading>
            <p className="mt-5 max-w-2xl leading-relaxed">
              Share the cargo, origin, destination and preferred shipping date. Our team will review
              the requirements and discuss available options.
            </p>
          </div>
          <QuoteLink>Request Your Freight Quote</QuoteLink>
        </div>
      </section>
    </>
  );
}
