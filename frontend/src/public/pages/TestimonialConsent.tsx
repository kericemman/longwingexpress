import { Heading } from '../../shared/ui/Heading';
import { siteImages } from '../content/site-images';

export function TestimonialConsent() {
  const query = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
  return (
    <main className="testimonial-consent-page">
      <article className="testimonial-consent-document">
        <img
          className="testimonial-consent-logo"
          src={siteImages['long-wing-logo-transparent.png']}
          alt="Long Wing Express"
        />
        <Heading level={1} className="mt-3">
          Client Testimonial Consent
        </Heading>
        <p className="mt-5">
          I give Long Wing Express permission to use my testimonial and the identification details I
          provide below on its website and company communication channels.
        </p>
        <div className="testimonial-consent-fields">
          <label>
            Name
            <input defaultValue={query.get('client') ?? ''} />
          </label>
          <label>
            Email address
            <input type="email" defaultValue={query.get('email') ?? ''} />
          </label>
          <label>
            Company
            <input defaultValue={query.get('company') ?? ''} />
          </label>
          <label>
            Signature
            <input />
          </label>
          <label>
            Date
            <input type="date" />
          </label>
        </div>
        <p className="testimonial-consent-note">
          This consent covers publication of the testimonial and the name, title or company supplied
          with it. Mailing-list subscription is optional and handled separately through the
          testimonial submission form.
        </p>
        <footer className="testimonial-consent-footer">
          <p className="testimonial-consent-email-note">
            Please e-mail the filled copy to{' '}
            <a href="mailto:digital@longwingexpress.com">digital@longwingexpress.com</a>
          </p>
          <p className="py-10 testimonial-consent-contact">
            Call/WhatsApp Us <a href="https://wa.me/254733444774">+254 733 444 774</a>
          </p>
        </footer>
        <button className="button-primary print-hide" type="button" onClick={() => window.print()}>
          Print consent form
        </button>
      </article>
    </main>
  );
}
