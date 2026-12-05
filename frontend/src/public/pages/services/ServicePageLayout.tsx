import { ArrowDownIcon, ArrowRightIcon, ArrowUpRightIcon, PlusIcon } from '@phosphor-icons/react';
import type { EnquiryService } from '@longwing/shared';
import { imageSrcSet } from '../../content/image-delivery';
import { siteImages } from '../../content/site-images';
import { Heading } from '../../../shared/ui/Heading';

export type ServiceItem = { title: string; paragraphs: string[] };
export type ServicePageContent = {
  label: string;
  service: EnquiryService;
  title: string;
  subtitle: string;
  introduction: string[];
  image: keyof typeof siteImages;
  experienceImage?: keyof typeof siteImages;
  imageAlt: string;
  experienceImageAlt?: string;
  servicesEyebrow?: string;
  servicesTitle: string;
  servicesIntroduction?: string;
  services: ServiceItem[];
  processEyebrow: string;
  processTitle: string;
  processIntroduction?: string;
  process: ServiceItem[];
  experienceTitle: string;
  experience: string[];
  experiencePoints?: ServiceItem[];
  faqIntroduction?: string;
  faqs: ServiceItem[];
  ctaTitle: string;
  ctaCopy: string[];
  ctaLabel: string;
  disclaimer: string;
};

export function ServicePageLayout({ content }: { content: ServicePageContent }) {
  const image = siteImages[content.image];
  const experienceImage = siteImages[content.experienceImage ?? content.image];
  const quoteUrl = `/request-quote?service=${content.service}`;

  return (
    <>
      <section className="service-page-hero" aria-labelledby="service-page-title">
        <div className="site-container service-page-hero-grid">
          <div className="service-page-hero-copy">
            <nav className="service-page-breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{content.label}</span>
            </nav>
            <p className="service-page-kicker">{content.label}</p>
            <Heading level={1} id="service-page-title" className="mt-5">
              {content.title}
            </Heading>
            <p className="service-page-subtitle">{content.subtitle}</p>
            {content.introduction.map((paragraph) => (
              <p className="service-page-introduction" key={paragraph}>
                {paragraph}
              </p>
            ))}
            <div className="service-page-actions">
              <a className="button-primary" href={quoteUrl}>
                {content.ctaLabel}
                <ArrowUpRightIcon size={18} aria-hidden="true" />
              </a>
              <a className="service-page-text-link" href="#service-options">
                Explore services
                <ArrowDownIcon size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
          <figure className="service-page-hero-media">
            <img
              src={image}
              srcSet={imageSrcSet(image)}
              sizes="(min-width: 1024px) 45vw, 100vw"
              width={1600}
              height={1100}
              alt={content.imageAlt}
              fetchPriority="high"
            />
          </figure>
        </div>
      </section>

      <section id="service-options" className="site-container service-page-section">
        <div
          className={`service-page-section-heading${content.servicesIntroduction ? '' : ' is-single'}`}
        >
          <div>
            <p className="eyebrow">{content.servicesEyebrow ?? 'SERVICES'}</p>
            <Heading className="mt-4">{content.servicesTitle}</Heading>
          </div>
          {content.servicesIntroduction && <p>{content.servicesIntroduction}</p>}
        </div>
        <ol className="service-page-options">
          {content.services.map((item, index) => (
            <li key={item.title} data-service-number={String(index + 1).padStart(2, '0')}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <div>
                <Heading level={3}>{item.title}</Heading>
                {item.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="service-page-process" aria-labelledby="service-process-title">
        <div className="site-container service-page-section">
          <div className="service-page-process-heading">
            <p className="service-page-kicker">{content.processEyebrow}</p>
            <Heading id="service-process-title" className="mt-4 text-white">
              {content.processTitle}
            </Heading>
            {content.processIntroduction && <p>{content.processIntroduction}</p>}
          </div>
          <ol>
            {content.process.map((item, index) => (
              <li key={item.title}>
                <div>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {index < content.process.length - 1 && (
                    <ArrowRightIcon size={18} aria-hidden="true" />
                  )}
                </div>
                <Heading level={3} className="mt-7 text-white">
                  {item.title}
                </Heading>
                {item.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="site-container service-page-section service-page-experience">
        <div className="service-page-experience-copy">
          <p className="eyebrow">EXPERIENCE & RESPONSIBILITY</p>
          <Heading className="mt-4">{content.experienceTitle}</Heading>
          <div className="service-page-experience-text">
            {content.experience.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <a className="button-primary service-page-experience-cta" href={quoteUrl}>
            {content.ctaLabel}
            <ArrowUpRightIcon size={18} aria-hidden="true" />
          </a>
        </div>
        <figure className="service-page-experience-media">
          <img
            src={experienceImage}
            srcSet={imageSrcSet(experienceImage)}
            sizes="(min-width: 1024px) 46vw, 100vw"
            width={1400}
            height={1000}
            alt={content.experienceImageAlt ?? content.imageAlt}
            loading="lazy"
          />
        </figure>
        {content.experiencePoints && (
          <ol>
            {content.experiencePoints.map((item, index) => (
              <li key={item.title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <Heading level={3}>{item.title}</Heading>
                {item.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="service-page-faqs" aria-labelledby="service-faq-title">
        <div className="site-container service-page-section">
          <div className="service-page-faq-heading">
            <div>
              <p className="eyebrow">BEFORE YOU ENQUIRE</p>
              <Heading id="service-faq-title" className="mt-4">
                Frequently Asked Questions.
              </Heading>
            </div>
            {content.faqIntroduction && <p>{content.faqIntroduction}</p>}
          </div>
          <div className="service-page-faq-grid">
            {content.faqs.map((faq) => (
              <details key={faq.title}>
                <summary>
                  <Heading level={3} className="faq-question-heading">
                    {faq.title}
                  </Heading>
                  <PlusIcon size={20} aria-hidden="true" />
                </summary>
                <div>
                  {faq.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="site-container service-page-section">
        <div className="service-page-final">
          <div>
            <p className="service-page-kicker">START THE CONVERSATION</p>
            <Heading className="mt-4 text-white">{content.ctaTitle}</Heading>
            {content.ctaCopy.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <small>{content.disclaimer}</small>
          </div>
          <a className="button-primary" href={quoteUrl}>
            {content.ctaLabel}
            <ArrowUpRightIcon size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
