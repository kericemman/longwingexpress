import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { Heading } from '../../../shared/ui/Heading';
const reasons = [
  {
    label: 'Operational record',
    title: 'Experience Built Through Real Cargo Operations',
    paragraphs: [
      'Our operational records show sustained cargo activity and significant growth between 2023 and 2025.',
      'That experience forms part of the knowledge we bring to conversations about your freight requirements.',
    ],
  },
  {
    label: 'Client responsibility',
    title: 'Relationships That Extend Beyond a Single Shipment',
    paragraphs: [
      'Our cargo records include customers who have worked with us across multiple reporting years.',
      'We understand that repeat business comes with continued responsibility.',
    ],
  },
  {
    label: 'Destination experience',
    title: 'Experience Across African and International Destinations',
    paragraphs: [
      'Our documented shipment history includes cargo movements involving destinations across Africa and beyond.',
      'Every route has its own requirements. Understanding where your cargo needs to go is where the conversation begins.',
    ],
  },
];
export function WhyLongWing() {
  return (
    <section className="why-longwing" id="why-long-wing" aria-labelledby="why-longwing-title">
      <div className="site-container why-editorial-layout">
        <div className="why-editorial-intro">
          <p className="eyebrow">WHY LONG WING EXPRESS</p>
          <Heading id="why-longwing-title" className="mt-4 text-white">
            Freight Experience You Can Trace Beyond the Promise.
          </Heading>
          <p className="why-editorial-lead">
            When you choose a freight company, you're trusting its team with more than a shipment.
          </p>
          <a className="why-company-link" href="/about-us">
            Discover Our Company <ArrowUpRightIcon size={20} aria-hidden="true" />
          </a>
          <img
            className="why-workflow-illustration"
            src="/assets/long-wing-cargo-workflow.png"
            alt="Illustrated Long Wing Express cargo workflow from enquiry and preparation to transport"
            width={1086}
            height={1448}
            loading="lazy"
          />
          <p className="why-signoff">Cargo Solutions Everywhere.</p>
        </div>

        <div className="why-evidence">
          <ol>
            {reasons.map(({ label, title, paragraphs }, index) => (
              <li key={title}>
                <div className="why-evidence-meta">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span>{label}</span>
                </div>
                <div className="why-evidence-copy">
                  <Heading level={3} className="text-white">
                    {title}
                  </Heading>
                  {paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
