import { siteImages } from '../../content/site-images';
import { InlineSearch } from './InlineSearch';
import { useEffect, useRef, useState } from 'react';
import { ListIcon, XIcon, ArrowUpRightIcon, CaretDownIcon } from '@phosphor-icons/react';
import { services } from '../../content/pages';
import { SearchModal } from './SearchModal';
export function Logo() {
  return (
    <span className="brand-image">
      <img
        src={siteImages['long-wing-logo-transparent.png']}
        width="543"
        height="181"
        alt="Long Wing Express — Cargo Solutions Everywhere"
      />
    </span>
  );
}
export function Header({ path = '/' }: { path?: string }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const mobile = useRef<HTMLDetailsElement>(null);
  const close = () =>
    header.current
      ?.querySelectorAll('details[open]')
      .forEach((detail) => detail.removeAttribute('open'));
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 12);
    const outside = (event: MouseEvent) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && header.current?.contains(document.activeElement)) {
        const detail = (document.activeElement as HTMLElement).closest('details');
        if (detail) {
          detail.removeAttribute('open');
          detail.querySelector('summary')?.focus();
        }
      }
    };
    const resize = () => {
      if (window.innerWidth >= 1024 && mobile.current) mobile.current.open = false;
    };
    const openSearch = () => setSearchOpen(true);
    document.addEventListener('longwing:open-search', openSearch);
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    document.addEventListener('click', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('longwing:open-search', openSearch);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
      document.removeEventListener('click', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  const link = (href: string, label: string) => (
    <a href={href} aria-current={path === href ? 'page' : undefined} onClick={close}>
      {label}
    </a>
  );
  const group = (label: string, items: { path: string; label: string }[]) => (
    <details className="public-dropdown">
      <summary>
        {label}
        <CaretDownIcon size={14} aria-hidden="true" />
      </summary>
      <div className="public-dropdown-panel">
        {items.map((item) => (
          <span key={item.path}>{link(item.path, item.label)}</span>
        ))}
      </div>
    </details>
  );
  const navigation = (
    <>
      {link('/', 'Home')}
      {group('Services', services)}
      {group('Company', [
        { path: '/about-us', label: 'About Long Wing' },
        { path: '/team', label: 'Our team' },
        { path: '/case-studies', label: 'Case studies' },
        { path: '/reports', label: 'Company reports' },
      ])}
      {link('/articles', 'Insights')}
      {link('/contact', 'Contact')}
    </>
  );
  return (
    <>
      <header ref={header} className={`public-header ${scrolled ? 'public-header--scrolled' : ''}`}>
        <div className="site-container public-nav-row">
          <a href="/" className="public-logo" aria-label="Long Wing Express homepage">
            <Logo />
          </a>
          <InlineSearch />
          <a className="button-primary public-top-cta" href="/request-quote">
            Request a Freight Quote <ArrowUpRightIcon size={17} aria-hidden="true" />
          </a>
          <div className="public-mobile-controls">
            <InlineSearch mobile />
            <details ref={mobile} className="public-mobile-menu">
              <summary className="icon-button" aria-label="Toggle navigation">
                <ListIcon className="menu-open-icon" size={22} />
                <XIcon className="menu-close-icon" size={22} />
              </summary>
              <nav
                aria-label="Mobile navigation"
                className="public-navigation public-navigation-mobile"
              >
                {navigation}
                <a className="button-primary public-quote" href="/request-quote" onClick={close}>
                  Request a Freight Quote <ArrowUpRightIcon size={17} aria-hidden="true" />
                </a>
              </nav>
            </details>
          </div>
        </div>
        <div className="public-nav-bottom">
          <nav
            aria-label="Main navigation"
            className="site-container public-navigation public-navigation-desktop"
          >
            {navigation}
          </nav>
        </div>
      </header>
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
}
