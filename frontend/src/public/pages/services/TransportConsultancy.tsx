import { ServicePageLayout, type ServicePageContent } from './ServicePageLayout';

const content: ServicePageContent = {
  label: 'TRANSPORT CONSULTANCY / NAIROBI, KENYA',
  service: 'consultancy',
  title: 'Make Better Decisions About Your Transport Operations.',
  subtitle: 'Aviation, Logistics & Business Advisory Services.',
  introduction: [
    'Transport decisions affect far more than the movement of goods or passengers.',
    'They influence operating costs, customer commitments, available capacity, commercial risk, and the ability to grow.',
    'Long Wing Express provides transport consultancy services for businesses seeking practical guidance on aviation, logistics, and operational challenges.',
    "We begin by understanding the decision you're facing and the support needed to move forward.",
  ],
  image: 'transport-consultancy-hero.jpg',
  experienceImage: 'aviation-ramp.svg',
  imageAlt: 'Air passenger working on a laptop during a flight',
  experienceImageAlt: 'Illustration of coordinated aviation ground operations',
  servicesEyebrow: 'OUR CONSULTANCY SERVICES',
  servicesTitle: 'Support for the Decisions Behind Your Operations.',
  services: [
    {
      title: 'Aviation Consultancy',
      paragraphs: [
        'Evaluate aviation-related business and operational questions, including commercial development, service planning, and opportunities to improve coordination.',
        "The scope of advice is agreed according to the client's requirements and the expertise available.",
      ],
    },
    {
      title: 'Logistics & Supply Chain Advisory',
      paragraphs: [
        'Explore challenges involving shipment planning, transport arrangements, supply chain coordination, and logistics processes.',
        'Our objective is to help clients identify issues worth investigating and potential options for improvement.',
      ],
    },
    {
      title: 'Transport Network & Route Assessment',
      paragraphs: [
        'Review proposed transport networks, route considerations, service requirements, and operational constraints.',
        'We can discuss opportunities to improve how routes and transport resources are planned.',
      ],
    },
    {
      title: 'Business & Commercial Development',
      paragraphs: [
        'Businesses entering new markets or reviewing existing services need to understand their commercial priorities.',
        'We help clients explore market positioning, service development, and relevant business opportunities within the agreed consultancy scope.',
      ],
    },
    {
      title: 'Operational Improvement',
      paragraphs: [
        'Repeated delays, unclear responsibilities, and inefficient processes can create operational pressure.',
        'We work with clients to identify the questions, information, and processes that should be examined before improvement decisions are made.',
      ],
    },
  ],
  processEyebrow: 'HOW A CONSULTANCY ENGAGEMENT BEGINS',
  processTitle: 'First, We Understand the Problem.',
  process: [
    {
      title: 'Tell Us About Your Challenge',
      paragraphs: [
        'Describe your business, the decision you need to make, and the problem or opportunity you want to address.',
      ],
    },
    {
      title: 'Define the Scope',
      paragraphs: [
        'We discuss the objectives, available information, deliverables, and expertise required for the proposed engagement.',
      ],
    },
    {
      title: 'Agree on the Assignment',
      paragraphs: [
        'Where a suitable engagement is identified, both parties review the proposed approach, timelines, commercial terms, and responsibilities.',
      ],
    },
    {
      title: 'Carry Out the Agreed Work',
      paragraphs: [
        'Following confirmation, the consultancy proceeds according to the agreed scope and deliverables.',
      ],
    },
  ],
  experienceTitle: 'Experience Matters. So Does Understanding Your Business.',
  experience: [
    "Transport consultancy should begin with the client's actual operating environment rather than assumptions.",
    'Long Wing Express is led by Charles Simiyu, who brings more than 25 years of experience across aviation, cargo, and logistics.',
    'That experience provides relevant industry context for discussions about transport operations and commercial challenges.',
    "The advice, analysis, and deliverables for each assignment must still be defined according to the client's objectives and the expertise required.",
  ],
  faqs: [
    {
      title: 'What kinds of businesses can request transport consultancy?',
      paragraphs: [
        'Aviation operators, logistics providers, freight businesses, and other organisations dealing with transport-related commercial or operational decisions may submit an enquiry.',
      ],
    },
    {
      title: 'Can you help us improve our logistics operations?',
      paragraphs: [
        'You can discuss the challenges you are experiencing, including coordination, routing, service planning, or operational processes. The appropriate scope will depend on your needs and the information available.',
      ],
    },
    {
      title: 'Do you offer aviation business consultancy?',
      paragraphs: [
        'Aviation consultancy is among the services Long Wing Express advertises. Specific assignments must be assessed for relevance, expertise, and available resources.',
      ],
    },
    {
      title: 'Can you advise on entering a new market?',
      paragraphs: [
        'Market-related advisory requests can be considered. Any proposed assignment should clearly define the market, commercial objectives, information requirements, and expected deliverables.',
      ],
    },
    {
      title: 'Do you provide regulatory compliance advice?',
      paragraphs: [
        'Regulatory issues may form part of an operational assessment, but formal legal, licensing, and specialist compliance opinions must come from appropriately qualified professionals.',
      ],
    },
    {
      title: 'How is consultancy priced?',
      paragraphs: [
        'Fees depend on the scope, expected deliverables, expertise required, and agreed terms. A proposal can be discussed once the requirements are understood.',
      ],
    },
  ],
  ctaTitle: 'What Decision Does Your Business Need to Make?',
  ctaCopy: [
    "Tell us what you're trying to solve, what you've already considered, and where you need support.",
    'Our team can review your enquiry and discuss whether a suitable consultancy engagement can be developed.',
  ],
  ctaLabel: 'Request a Consultancy Discussion',
  disclaimer:
    'Consultancy scope, deliverables, fees, and responsibilities are agreed before work begins.',
};

export function TransportConsultancy() {
  return <ServicePageLayout content={content} />;
}
