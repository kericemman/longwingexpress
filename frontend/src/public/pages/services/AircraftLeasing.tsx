import { ServicePageLayout, type ServicePageContent } from './ServicePageLayout';

const content: ServicePageContent = {
  label: 'AIRCRAFT LEASING SERVICES / KENYA',
  service: 'aircraft-leasing',
  title: 'Explore Aircraft Leasing Arrangements for Your Operational Needs.',
  subtitle: 'Aircraft Sourcing & Leasing Enquiries for Aviation Businesses.',
  introduction: [
    'An aircraft is a major commercial commitment. Finding a suitable leasing arrangement requires more than identifying an available aircraft.',
    'Fleet requirements, aircraft specifications, lease duration, operational responsibilities, and commercial terms all matter.',
    'Long Wing Express helps aviation businesses explore aircraft leasing opportunities based on their operating needs and proposed lease arrangements.',
  ],
  image: 'service-aircraft-leasing-freepik.jpg',
  imageAlt: 'Aircraft positioned together on an airport apron',
  servicesEyebrow: 'AIRCRAFT LEASING SERVICES',
  servicesTitle: 'Find an Arrangement That Fits Your Operation.',
  services: [
    {
      title: 'Aircraft Sourcing Enquiries',
      paragraphs: [
        'Tell us what type of aircraft your operation requires, its intended use, and the period for which it is needed.',
        'We can explore aircraft sourcing possibilities based on the requirements and available market options.',
      ],
    },
    {
      title: 'Short-Term Leasing Requirements',
      paragraphs: [
        'Some operations need additional aircraft capacity for a defined period.',
        'Share your intended use, preferred start date, and operating requirements so potential arrangements can be assessed.',
      ],
    },
    {
      title: 'Long-Term Leasing Requirements',
      paragraphs: [
        'Longer-term aircraft needs require consideration of commercial commitments, fleet planning, aircraft suitability, and operating responsibilities.',
        'We help customers explore potential leasing arrangements aligned with those requirements.',
      ],
    },
    {
      title: 'Lessor & Lessee Introductions',
      paragraphs: [
        'A suitable leasing arrangement depends on bringing together parties whose aircraft requirements and commercial expectations are compatible.',
        'We can discuss potential sourcing and introduction opportunities, subject to the applicable mandates and agreements.',
      ],
    },
    {
      title: 'Leasing Arrangement Coordination',
      paragraphs: [
        'Aircraft leasing involves technical, legal, commercial, and regulatory considerations.',
        'Our team can discuss the coordination support required for a proposed transaction and identify matters that need specialist review.',
      ],
    },
  ],
  processEyebrow: 'HOW AN AIRCRAFT LEASING ENQUIRY WORKS',
  processTitle: 'Start With the Aircraft and the Operation.',
  process: [
    {
      title: 'Define Your Requirement',
      paragraphs: [
        'Provide the intended aircraft use, preferred type, operating region, lease duration, and anticipated start date.',
      ],
    },
    {
      title: 'Assess Potential Options',
      paragraphs: [
        'We review the stated requirements and discuss what sourcing or leasing arrangements may be worth exploring.',
      ],
    },
    {
      title: 'Review the Proposed Terms',
      paragraphs: [
        'Where a potential opportunity is identified, the parties assess the proposed commercial structure, aircraft information, responsibilities, and necessary due diligence.',
      ],
    },
    {
      title: 'Progress Through Formal Agreements',
      paragraphs: [
        'Any transaction proceeds only after the relevant parties have completed the required reviews, approvals, and contractual arrangements.',
      ],
    },
  ],
  experienceTitle: 'Aircraft Leasing Calls for Careful Evaluation.',
  experience: [
    'No two leasing requirements are identical.',
    'An operator seeking temporary capacity may have different commercial and operational priorities from an organisation evaluating a longer-term fleet commitment.',
    "Long Wing Express's aviation experience provides a basis for discussing these requirements, but aircraft availability, technical condition, contractual rights, and regulatory approvals must be established for each proposed arrangement.",
    'We do not treat an initial leasing enquiry as confirmation that a particular aircraft is available.',
  ],
  faqs: [
    {
      title: 'Can Long Wing Express help me find an aircraft to lease?',
      paragraphs: [
        'Long Wing Express advertises aircraft leasing services and can assess sourcing-related enquiries. The availability of a suitable aircraft or leasing arrangement must be established for each request.',
      ],
    },
    {
      title: 'Do you offer short-term and long-term aircraft leasing?',
      paragraphs: [
        'Both short-term and long-term leasing requirements can be discussed. The applicable options and contractual structure depend on the aircraft, parties involved, and commercial terms.',
      ],
    },
    {
      title: 'What information should I provide?',
      paragraphs: [
        'Share the aircraft type or capacity required, intended use, operating region, proposed lease period, preferred start date, and any relevant technical requirements.',
      ],
    },
    {
      title: 'Do you own the aircraft available for leasing?',
      paragraphs: [
        'An aircraft leasing enquiry does not imply that Long Wing Express owns the aircraft. Ownership, representation authority, and the identity of the contracting parties must be confirmed for any proposed transaction.',
      ],
    },
    {
      title: 'Can you assist with lease documentation and approvals?',
      paragraphs: [
        'We can discuss coordination requirements, but legal, technical, financial, and regulatory reviews must be carried out by the appropriate qualified parties.',
      ],
    },
    {
      title: 'How quickly can a leasing arrangement be completed?',
      paragraphs: [
        'Timing depends on aircraft availability, negotiations, due diligence, documentation, and applicable approvals. No completion date can be guaranteed before these matters have been assessed.',
      ],
    },
  ],
  ctaTitle: 'Looking for Aircraft Capacity?',
  ctaCopy: [
    'Tell us the aircraft requirements, intended operation, and proposed lease period.',
    'Our team can review your enquiry and discuss whether suitable sourcing or leasing opportunities can be explored.',
  ],
  ctaLabel: 'Discuss Aircraft Leasing',
  disclaimer:
    'Enquiries do not constitute aircraft offers, confirmed availability, or binding lease commitments.',
};

export function AircraftLeasing() {
  return <ServicePageLayout content={content} />;
}
