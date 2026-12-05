import { EnvelopeIcon, PhoneIcon, ArrowUpIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
// import { Heading } from './Heading';
import { services } from '../../content/pages';
export function Footer() {
  return (
    <footer className="public-footer">
      <div className="site-container py-10 md:py-14">
        {/* <div className="footer-intro">
          <div>
            <p className="eyebrow">LET’S TALK ABOUT YOUR SHIPMENT</p>
            <Heading className="mt-3">What needs to move?</Heading>
            <p className="mt-3 max-w-xl text-muted">
              Tell us the origin, destination and shipment requirements so our team can assess the
              available options.
            </p>
          </div>
          <a className="button-primary shrink-0" href="/request-quote">
            Request a Freight Quote <ArrowUpRightIcon size={18} aria-hidden="true" />
          </a>
        </div> */}
        <div className="footer-grid">
          <div>
            <p className="text-sm font-semibold text-white">Cargo Solutions Everywhere.</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Air freight and aviation solutions from Nairobi, Kenya.
            </p>
            <div className="mt-5 flex flex-col items-start">
              <a className="footer-link gap-2" href="mailto:cargo@longwingexpress.com">
                <EnvelopeIcon size={17} aria-hidden="true" />
                cargo@longwingexpress.com
              </a>
              <a className="footer-link gap-2" href="tel:+254733444775">
                <PhoneIcon size={17} aria-hidden="true" />
                +254 733 444 775
              </a>
            </div>
          </div>
          <nav aria-label="Footer services">
            <p className="footer-title">Our services</p>
            {services.map((service) => (
              <a className="footer-link" href={service.path} key={service.path}>
                {service.label}
              </a>
            ))}
          </nav>
          <nav aria-label="Footer company">
            <p className="footer-title">Long Wing</p>
            {[
              ['/about-us', 'About us'],
              ['/team', 'Our team'],
              ['/case-studies', 'Case studies'],
              ['/statistics', 'Company statistics'],
              ['/contact', 'Contact us'],
            ].map(([href, label]) => (
              <a className="footer-link" href={href} key={href}>
                {label}
              </a>
            ))}
          </nav>
          <nav aria-label="Footer resources">
            <p className="footer-title">Explore</p>
            {[
              ['/articles', 'Articles & insights'],
              ['/reports', 'Company reports'],
              ['/services', 'All solutions'],
            ].map(([href, label]) => (
              <a className="footer-link" href={href} key={href}>
                {label}
              </a>
            ))}
            <button
              type="button"
              className="footer-link"
              onClick={() => document.dispatchEvent(new Event('longwing:open-search'))}
            >
              Search the site
            </button>
          </nav>
        </div>
        <details className="mt-4 text-xs text-muted">
          <summary className="cursor-pointer min-h-11 flex items-center">Image credits</summary>
          <p>Representative equipment imagery; CSS crop and gradient applied.</p>
          <ul className="mt-2 space-y-2">
            <li>
              <a
                className="underline"
                href="https://www.magnific.com/free-photo/high-angle-plane-truck-with-boxes_33752563.htm"
                target="_blank"
                rel="noopener noreferrer"
              >
                Air freight image by Magnific
              </a>{' '}
              · Free stock licence with attribution
            </li>
            <li>
              <a
                className="underline"
                href="https://www.magnific.com/free-photo/private-luxury-jet-airport-terminal_28006087.htm"
                target="_blank"
                rel="noopener noreferrer"
              >
                Air charter image by HelloDavidPradoPerucha on Magnific
              </a>{' '}
              · Free stock licence with attribution
            </li>
            <li>
              <a
                className="underline"
                href="https://www.magnific.com/free-photo/aircrafts-airport_2792094.htm"
                target="_blank"
                rel="noopener noreferrer"
              >
                Aircraft leasing image by rawpixel.com on Magnific
              </a>{' '}
              · Free stock licence with attribution
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Air_cargo_container_and_plates.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                Bearas
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by-sa/4.0"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-SA 4.0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Reefer_containers.webp"
                target="_blank"
                rel="noopener noreferrer"
              >
                Wikideas1
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="http://creativecommons.org/publicdomain/zero/1.0/deed.en"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:CFM56-7B26_Engine.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                Blervis
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by-sa/4.0"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-SA 4.0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/w/index.php?curid=32256824"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ken Fielding
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by-sa/3.0/"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-SA 3.0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Nairobi_city_skyline_at_dawn_2025.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                City photo: Clinton Nyabuto
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by-sa/4.0"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-SA 4.0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:PortSudan_center_harbour.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                City photo: Bertramz
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by/3.0"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY 3.0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Sudan_Juba_bridge.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                City photo: User DEMOSH on flickr.com
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by/2.0"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY 2.0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Mogadishu_Skyline_11th_picture.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                City photo: Isma4l
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by-sa/4.0"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-SA 4.0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Vue_a%C3%A9rienne_d%27une_ciel_grise_%C3%A0_N%27djamena.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                City photo: Korom10
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by-sa/4.0"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY-SA 4.0
              </a>
            </li>
            <li>
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Bangkok_skyline_at_sunset,_Bangkok,_Thailand.jpg"
                target="_blank"
                rel="noopener noreferrer"
              >
                City photo: Vyacheslav Argenberg
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by/4.0"
                target="_blank"
                rel="noopener noreferrer"
              >
                CC BY 4.0
              </a>
            </li>
          </ul>
        </details>
        <div className="footer-bottom">
          <p>© {new Date().getUTCFullYear()} Long Wing Express Limited.</p>
          <p>Nairobi, Kenya</p>
          <a className="footer-link" href="/privacy-policy">
            Privacy Policy
          </a>
          <a className="footer-link" href="/terms-of-use">
            Terms of Use
          </a>
          <a className="footer-link gap-2" href="#main">
            Back to top <ArrowUpIcon size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
      <a
        className="whatsapp-float"
        href="https://wa.me/254733444775?text=Hello%20Long%20Wing%20Express%2C%20I%20would%20like%20to%20enquire%20about%20your%20cargo%20and%20aviation%20services."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Long Wing Express on WhatsApp"
      >
        <WhatsappLogoIcon size={24} weight="fill" aria-hidden="true" />
        <span>Chat with us</span>
      </a>
    </footer>
  );
}
