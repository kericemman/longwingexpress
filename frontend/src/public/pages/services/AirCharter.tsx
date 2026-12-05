import { ServicePageLayout, type ServicePageContent } from './ServicePageLayout';

const content: ServicePageContent = {
  label: 'AIR CHARTER SERVICES / NAIROBI, KENYA',
  service: 'air-charter',
  title: 'Aircraft Charter Solutions for Your Travel and Operational Needs.',
  subtitle: 'Private, Passenger, Emergency & Humanitarian Charter Arrangements.',
  introduction: [
    'Some journeys need more flexibility than scheduled flights can offer.',
    'Long Wing Express helps individuals, businesses, governments, and organisations explore aircraft charter options based on their destination, travel requirements, passenger needs, and operational circumstances.',
  ],
  image: 'service-air-charter-freepik.jpg',
  experienceImage: 'air-charter-experience.jpg',
  imageAlt: 'Aircraft charter illustration supplied for Long Wing Express',
  experienceImageAlt: 'Private charter aircraft positioned at an airport terminal',
  servicesTitle: 'What Kind of Flight Do You Need?',
  servicesIntroduction:
    "Different journeys require different aircraft arrangements. Whether you're planning group travel or coordinating an urgent operation, the right charter starts with understanding your requirements.",
  services: [
    {
      title: 'Passenger & Group Charters',
      paragraphs: [
        'Travelling with a team, delegation, or organised group?',
        'Explore charter arrangements based on your passenger numbers, destination, preferred dates, and travel requirements.',
      ],
    },
    {
      title: 'Private & Executive Charters',
      paragraphs: [
        'Some journeys require greater privacy, scheduling flexibility, or specific travel arrangements.',
        'We help individuals, businesses, and official delegations explore private aircraft charter options suited to their requirements.',
      ],
    },
    {
      title: 'Emergency & Specialised Charters',
      paragraphs: [
        'Urgent situations can require aircraft arrangements outside normal travel planning.',
        'Share the nature of the requirement, destination, timing, and operational considerations so our team can assess available charter options.',
        'Medical evacuation inquiries require separate confirmation of appropriately equipped operators, medical personnel, and permissions.',
      ],
    },
    {
      title: 'Humanitarian Charters',
      paragraphs: [
        'Moving personnel or coordinating humanitarian operations can involve demanding schedules, destinations, and logistical conditions.',
        'We support inquiries for humanitarian charter arrangements, with flight options assessed against the mission requirements and applicable operating conditions.',
      ],
    },
  ],
  processEyebrow: 'HOW OUR CHARTER PROCESS WORKS',
  processTitle: 'From Your Charter Enquiry to Flight Arrangements.',
  processIntroduction:
    "Every charter request begins with understanding the journey, the people or cargo involved, and the operating requirements. Here's how to get started.",
  process: [
    {
      title: 'Tell Us About Your Charter Requirements',
      paragraphs: [
        'Share your departure point, destination, preferred travel dates, passenger numbers or cargo details, and any special requirements.',
      ],
    },
    {
      title: 'We Assess the Available Options',
      paragraphs: [
        'Our team reviews your request against relevant aircraft options, routing, scheduling, and operational requirements. Additional information may be needed before a suitable arrangement can be proposed.',
      ],
    },
    {
      title: 'Review the Charter Proposal',
      paragraphs: [
        'Where a suitable arrangement is available, we share the proposed charter details, applicable costs, and conditions for your consideration.',
      ],
    },
    {
      title: 'Confirm Your Arrangements',
      paragraphs: [
        'Once the proposal is accepted and the necessary requirements are satisfied, our team coordinates the agreed charter arrangements and communicates the next steps.',
      ],
    },
  ],
  experienceTitle: 'Aviation Experience Behind Every Charter Conversation.',
  experience: [
    "Aircraft charter involves more than choosing a departure date. Routes, aircraft suitability, passenger or cargo requirements, and operational conditions all influence what's possible.",
    'Long Wing Express is founded and led by Charles Simiyu, who brings more than 25 years of experience in aviation, cargo, and logistics.',
    'As a charter services provider, we help customers explore aircraft arrangements based on their individual requirements, with availability and operating conditions assessed before any commitment is made.',
  ],
  experiencePoints: [
    {
      title: 'Led by Industry Experience',
      paragraphs: ['More than 25 years of aviation and logistics experience at founder level.'],
    },
    {
      title: 'Requirements Before Commitments',
      paragraphs: [
        'Aircraft suitability, routing, timing, and operational needs must be assessed before arrangements are confirmed.',
      ],
    },
    {
      title: 'Clear About Charter Arrangements',
      paragraphs: [
        'Proposed flights remain subject to available aircraft, qualified operators, applicable permissions, and agreed terms.',
      ],
    },
  ],
  faqIntroduction:
    "Aircraft charter arrangements depend on the journey, aircraft requirements, and operating conditions. Here's what to consider before requesting a quotation.",
  faqs: [
    {
      title: 'How much does it cost to charter an aircraft?',
      paragraphs: [
        'Charter costs depend on the aircraft required, route, travel dates, passenger or cargo requirements, and applicable operating charges. Additional services may also affect the price.',
        'Share your requirements with our team so the available arrangements and associated costs can be assessed.',
      ],
    },
    {
      title: 'How is the right aircraft selected for my charter?',
      paragraphs: [
        'Aircraft suitability depends on passenger numbers or cargo specifications, route distance, airport conditions, and the nature of the journey.',
        'Our team can review your requirements and discuss suitable options, subject to operator and aircraft availability.',
      ],
    },
    {
      title: 'Can I charter an aircraft to a destination outside Kenya?',
      paragraphs: [
        'You can submit an inquiry for international charter arrangements.',
        'Feasibility depends on the destination, available operators, aircraft suitability, airport access, and applicable aviation permissions. Not every destination or route will be available.',
      ],
    },
    {
      title: 'Can I request specific departure dates or a customised itinerary?',
      paragraphs: [
        'Yes. You can include preferred departure times, travel dates, destinations, and itinerary requirements in your inquiry.',
        'Requested arrangements are subject to aircraft availability, operational feasibility, and applicable approvals.',
      ],
    },
    {
      title: 'Can you assist with urgent or medical evacuation charter requests?',
      paragraphs: [
        'Long Wing Express advertises emergency and medical evacuation charter arrangements. Such requests require individual assessment.',
        'Any medical evacuation would depend on confirmation of an appropriately authorised aircraft operator, medical personnel, equipment, and necessary permissions. Availability must be verified before commitments are made.',
      ],
    },
    {
      title: 'Does requesting a charter quotation confirm my flight?',
      paragraphs: [
        'No. A quotation request begins the assessment process and does not reserve an aircraft or confirm a departure.',
        'Any booking is subject to a suitable proposal, acceptance of the applicable terms, availability, and completion of required arrangements.',
      ],
    },
  ],
  ctaTitle: 'Tell Us About Your Flight Requirements.',
  ctaCopy: [
    'Whether you are planning passenger travel, a private charter, or a specialised operation, start by sharing the details of your request.',
    'Our aviation team will review your requirements and discuss suitable charter arrangements, subject to aircraft availability and operational feasibility.',
  ],
  ctaLabel: 'Request an Air Charter Quote',
  disclaimer: 'Submitting an enquiry does not reserve an aircraft or confirm a flight.',
};

export function AirCharter() {
  return <ServicePageLayout content={content} />;
}
