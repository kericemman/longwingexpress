import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { EnquiryForm } from '../../components/forms/EnquiryForm';
import { Heading } from '../../../shared/ui/Heading';
import type { EnquiryOptions } from '../../content/pages';

export function Contact({ enquiryOptions }: { enquiryOptions?: EnquiryOptions }) {
  return (
    <>
      <section className="contact-hero" aria-labelledby="contact-title">
        <div className="site-container contact-hero-layout">
          <div>
            <nav className="contact-breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Contact</span>
            </nav>
            <p className="eyebrow">CONTACT LONG WING EXPRESS</p>
            <Heading level={1} id="contact-title" className="mt-4">
              Tell Us What You Need to Move.
            </Heading>
          </div>
        </div>
      </section>

      <section className="site-container contact-section">
        <div className="contact-layout">
          <div className="contact-form-panel">
            {/* <header>
              <p className="eyebrow">SEND AN ENQUIRY</p>
              <Heading className="mt-4">How Can We Help?</Heading>
              <p>
                Choose the service you need and provide the available details. Fields will adapt to
                the selected service.
              </p>
            </header> */}
            <EnquiryForm enquiryOptions={enquiryOptions} />
          </div>

          <aside className="contact-details" aria-labelledby="company-details-title">
            <div className="contact-details-primary">
              <p className="contact-details-label">COMPANY DETAILS</p>
              <Heading id="company-details-title" level={3} className="mt-4 text-white">
                Long Wing Express Limited
              </Heading>
              <dl>
                <div>
                  <dt>Address</dt>
                  <dd>
                    Mitchell Cotts Cargo Terminal
                    <br />
                    Nairobi, Kenya
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href="mailto:info@longwingexpress.com">info@longwingexpress.com</a>
                  </dd>
                </div>
                <div>
                  <dt>Telephone</dt>
                  <dd>
                    <a href="tel:+254733444775">+254 733 444 775</a>
                  </dd>
                </div>
              </dl>
              <p className="contact-disclaimer">
                An enquiry begins an assessment. It does not confirm a price, availability, route,
                aircraft, or booking.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="contact-map-section" aria-labelledby="contact-map-title">
        <div className="site-container contact-map-heading">
          <div>
            <Heading id="contact-map-title" className="mt-4">
              Visit Our Cargo Office
            </Heading>
          </div>
          <a
            className="contact-map-link"
            href="https://www.google.com/maps/search/?api=1&query=Mitchell+Cotts+Cargo+Terminal+Nairobi+Kenya"
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps
            <ArrowUpRightIcon size={18} aria-hidden="true" />
          </a>
        </div>
        <div className="contact-map-frame">
          <iframe
            title="Live map of Mitchell Cotts Cargo Terminal in Nairobi"
            src="https://www.google.com/maps?q=Mitchell%20Cotts%20Cargo%20Terminal%2C%20Nairobi%2C%20Kenya&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </section>
    </>
  );
}
