import { ServicePageLayout, type ServicePageContent } from './ServicePageLayout';

const content: ServicePageContent = {
  label: 'GENERAL SALES AGENT SERVICES / KENYA',
  service: 'gsa',
  title: "Expand Your Airline's Market Presence in Kenya.",
  subtitle: "Commercial Representation Built Around Your Airline's Priorities.",
  introduction: [
    'Entering a market is one challenge. Building meaningful commercial relationships within it is another.',
    'Long Wing Express offers General Sales Agent (GSA) services for airlines seeking local commercial representation, stronger market engagement, and opportunities to develop their cargo business.',
    'We work with airlines to explore sales representation arrangements aligned with their commercial objectives and agreed appointment scope.',
  ],
  image: 'cargo-plane-photo.jpg',
  imageAlt: 'Cargo aircraft on an airport apron',
  servicesEyebrow: 'GSA SERVICES',
  servicesTitle: 'The Local Commercial Support Your Airline Needs.',
  servicesIntroduction:
    "A successful agency arrangement begins with understanding the airline's network, available capacity, target customers, and commercial priorities.",
  services: [
    {
      title: 'Airline Sales Representation',
      paragraphs: [
        'Engage with prospective cargo customers and freight partners through a locally coordinated sales approach.',
        "Representation activities are defined by the airline's agreement and authorised scope.",
      ],
    },
    {
      title: 'Market Development',
      paragraphs: [
        'Explore opportunities to establish or expand commercial activity in Kenya and relevant regional markets.',
        'This may include identifying customer segments, assessing demand, and developing market-entry priorities.',
      ],
    },
    {
      title: 'Cargo Capacity Sales Support',
      paragraphs: [
        'Available cargo capacity only creates commercial opportunity when the right customers know how to access it.',
        'We help airlines explore approaches to promoting capacity and developing demand within agreed commercial arrangements.',
      ],
    },
    {
      title: 'Customer & Trade Relationships',
      paragraphs: [
        'Support communication and relationship development with freight forwarders, cargo customers, and other relevant stakeholders.',
      ],
    },
    {
      title: 'Commercial Market Intelligence',
      paragraphs: [
        'Market decisions require an understanding of demand, customer requirements, and the competitive environment.',
        "We can discuss market research and commercial reporting arrangements suited to the airline's objectives.",
      ],
    },
  ],
  processEyebrow: 'HOW A GSA ENGAGEMENT BEGINS',
  processTitle: 'From Commercial Objectives to a Defined Representation Agreement.',
  process: [
    {
      title: 'Discuss Your Market Priorities',
      paragraphs: [
        'Tell us about your airline, network, proposed market, available services, and commercial objectives.',
      ],
    },
    {
      title: 'Assess the Opportunity',
      paragraphs: [
        'We review the proposed scope, target customers, market requirements, and potential representation model.',
      ],
    },
    {
      title: 'Agree on Responsibilities',
      paragraphs: [
        'Where both parties identify a suitable opportunity, the proposed agreement establishes responsibilities, commercial terms, reporting, and authorised activities.',
      ],
    },
    {
      title: 'Begin the Agreed Engagement',
      paragraphs: [
        'Following formal appointment, the parties coordinate the activities defined in the agreement.',
      ],
    },
  ],
  experienceTitle: 'Commercial Representation Requires Clear Responsibilities.',
  experience: [
    'An airline needs to know who is authorised to represent it, which activities fall within the agreement, and how commercial performance will be reviewed.',
    'Long Wing Express approaches GSA enquiries by establishing these expectations before representation begins.',
    'Our company is founded and led by Charles Simiyu, who brings more than 25 years of experience in aviation, cargo, and logistics.',
    'A formal airline representation relationship, however, is established by an applicable appointment agreement, not by experience alone.',
  ],
  faqs: [
    {
      title: 'What does a General Sales Agent do?',
      paragraphs: [
        "A GSA represents an airline in an agreed market and carries out specific sales or commercial functions under the airline's authorisation. Responsibilities vary by contract.",
      ],
    },
    {
      title: 'Does Long Wing Express provide cargo GSA services?',
      paragraphs: [
        'Long Wing Express advertises airline GSA services, including cargo-related commercial representation. The exact services available depend on the proposed engagement and agreed scope.',
      ],
    },
    {
      title: 'Can you help an airline enter the Kenyan market?',
      paragraphs: [
        'Airlines may contact us to discuss market-entry and commercial representation requirements. Feasibility and responsibilities are assessed before an agreement is made.',
      ],
    },
    {
      title: 'Can a GSA help sell unused cargo capacity?',
      paragraphs: [
        "Capacity sales support may form part of a GSA engagement. The approach depends on the airline's network, available capacity, pricing authority, and commercial agreement.",
      ],
    },
    {
      title: "Does a GSA agreement mean you operate the airline's flights?",
      paragraphs: [
        'No. Commercial representation does not, by itself, make the GSA an aircraft operator.',
      ],
    },
    {
      title: 'How do we begin discussing an appointment?',
      paragraphs: [
        "Share your airline's market objectives, proposed destinations or services, expected representation scope, and relevant contact information.",
      ],
    },
  ],
  ctaTitle: 'Looking for an Airline Representation Partner in Kenya?',
  ctaCopy: [
    "Tell us about your airline, the market you're targeting, and the commercial support you're seeking.",
    'Our team can review your requirements and discuss whether a suitable representation arrangement can be explored.',
  ],
  ctaLabel: 'Discuss GSA Representation',
  disclaimer: 'An enquiry does not establish an airline appointment or agency agreement.',
};

export function GSA() {
  return <ServicePageLayout content={content} />;
}
