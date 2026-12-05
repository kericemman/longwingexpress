import { siteImages } from '../../content/site-images';
import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { Heading } from '../../../shared/ui/Heading';
export function Hero() {
  return (
    <section className="aviation-hero" aria-labelledby="home-hero-title">
      <div className="hero-background" aria-hidden="true" />
      <div className="site-container hero-layout">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <span aria-hidden="true" />
            AIR FREIGHT & LOGISTICS SERVICES IN KENYA
          </p>
          <Heading level={1} id="home-hero-title" className="mt-6 text-white">
            Your Cargo Has a Destination.
            <br />
            <span className="text-accent">Your Business Has a Deadline.</span>
          </Heading>
          <p className="mt-6 max-w-xl font-medium leading-relaxed text-white">
            Air Cargo Solutions for Businesses That Depend on Delivering.
          </p>
          <p className="mt-4 max-w-xl leading-relaxed text-white/85">
            From commercial shipments to urgent and specialised cargo, Long Wing Express helps
            businesses, freight forwarders, and organisations coordinate air freight and logistics
            across Africa and beyond.
          </p>
          <div className="hero-actions">
            <a className="button-primary" href="/request-quote">
              Request a Freight Quote <ArrowUpRightIcon size={18} aria-hidden="true" />
            </a>
            <a className="hero-secondary" href="/air-freight">
              Explore Freight Services{' '}
              <span className="hero-arrow" aria-hidden="true">
                <ArrowUpRightIcon size={22} />
              </span>
            </a>
          </div>
        </div>
        <div className="freight-motion-panel">
          {/* <div className="freight-panel-heading">
            <span>NAIROBI · CARGO & AVIATION</span>
            <button
              className="hero-motion-control"
              aria-label={paused ? 'Resume hero motion' : 'Pause hero motion'}
              aria-pressed={paused}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <PlayIcon size={17} /> : <PauseIcon size={17} />}
            </button>
          </div> */}
          <div className="freight-scene" aria-hidden="true">
            <img
              src={siteImages['aviation-ramp.svg']}
              alt=""
              width={1600}
              height={900}
              fetchPriority="high"
            />
            <svg className="freight-cart" viewBox="0 0 320 140">
              <g stroke="#a7b4a8" strokeWidth="3">
                <path d="M22 95h258v17H22z" fill="#607468" />
                <path d="M40 44h70v50H40zm75-12h72v62h-72zm78 20h65v42h-65z" fill="#cfa66c" />
                <path d="M74 45v46m75-57v57m75-37v37" stroke="#f1d5a3" strokeWidth="7" />
                <path d="M280 106h35" />
                <circle cx="65" cy="117" r="13" fill="#152e23" />
                <circle cx="238" cy="117" r="13" fill="#152e23" />
              </g>
            </svg>
            <span className="freight-scan" />
          </div>
        </div>
      </div>
    </section>
  );
}
