import { ServicePageLayout, type ServicePageContent } from './ServicePageLayout';

const content: ServicePageContent = {
  label: 'FLIGHT SUPPORT SERVICES / NAIROBI, KENYA',
  service: 'flight-support',
  title: 'Flight Support Arrangements for Your Aviation Operations.',
  subtitle: 'Ground Handling, Fuel Coordination & Operational Support Enquiries.',
  introduction: [
    'A flight plan is only one part of a successful operation.',
    'Aircraft operators also need to consider ground services, fuel requirements, airport arrangements, documentation, and the operating conditions at each destination.',
    'Long Wing Express helps aviation customers explore flight support arrangements based on their route, aircraft requirements, and operational needs.',
  ],
  image: 'urgent-cargo-photo.jpg',
  imageAlt: 'Aircraft engine and ground operations at an airport',
  servicesEyebrow: 'OUR FLIGHT SUPPORT SERVICES',
  servicesTitle: 'The Arrangements That Need Attention Before Arrival.',
  services: [
    {
      title: 'Ground Handling Coordination',
      paragraphs: [
        'Discuss ground handling requirements such as aircraft turnaround, passenger or cargo handling, and relevant airport services.',
        'Arrangements depend on the airport, service providers, and operating requirements.',
      ],
    },
    {
      title: 'Fuel Coordination',
      paragraphs: [
        'Share your aircraft type, location, fuel requirements, and proposed operating schedule.',
        'Our team can assess fuel coordination options, subject to supplier availability and applicable conditions.',
      ],
    },
    {
      title: 'Flight Planning & Navigation Support',
      paragraphs: [
        'Flight operations may require route planning, navigation-related arrangements, and coordination with the relevant aviation service providers.',
        'Tell us about your proposed operation so the applicable support requirements can be reviewed.',
      ],
    },
    {
      title: 'Permits & Regulatory Coordination',
      paragraphs: [
        'Overflight, landing, and other aviation permissions may be required depending on the route and nature of the flight.',
        'We help customers explore the relevant coordination requirements. All approvals remain subject to the responsible authorities.',
      ],
    },
    {
      title: 'Special Flight Requirements',
      paragraphs: [
        'Non-routine flights may involve additional ground services, documentation, or operational considerations.',
        'Share the specifics of your planned operation so suitable support arrangements can be assessed.',
      ],
    },
  ],
  processEyebrow: 'HOW TO REQUEST FLIGHT SUPPORT',
  processTitle: 'Start With Your Flight Details.',
  process: [
    {
      title: 'Share Your Operation',
      paragraphs: [
        'Provide your aircraft type, registration, proposed route, airports, dates, and requested services.',
      ],
    },
    {
      title: 'Review the Requirements',
      paragraphs: [
        'We assess the requested support activities, relevant airport conditions, and information needed from the operator.',
      ],
    },
    {
      title: 'Discuss Available Arrangements',
      paragraphs: [
        'Where services can be coordinated, the proposed scope, costs, responsibilities, and conditions are shared for review.',
      ],
    },
    {
      title: 'Confirm the Agreed Support',
      paragraphs: [
        'Once the arrangements are accepted, the responsible parties coordinate the agreed next steps.',
      ],
    },
  ],
  experienceTitle: 'Aviation Support Begins With Operational Clarity.',
  experience: [
    'Flight support involves different service providers, authorities, and operational responsibilities.',
    'Long Wing Express understands the importance of establishing what a flight requires before commitments are made.',
    'Led by Charles Simiyu, with more than 25 years of aviation and cargo logistics experience, the company offers aviation and flight support services from Kenya.',
    'Our role in each operation depends on the agreed service scope and the responsibilities of the relevant aircraft operator and third-party providers.',
  ],
  faqs: [
    {
      title: 'What information is needed for a flight support enquiry?',
      paragraphs: [
        'Start with the aircraft type and registration, route, airports, proposed dates and times, contact details, and services required.',
      ],
    },
    {
      title: 'Can you help coordinate aircraft ground handling?',
      paragraphs: [
        'Ground handling coordination is among the services Long Wing Express advertises. Actual arrangements depend on the airport, service providers, and operational requirements.',
      ],
    },
    {
      title: 'Can you arrange aviation fuel?',
      paragraphs: [
        'Fuel coordination enquiries can be assessed against the location, aircraft requirements, and supplier availability. Fuel supply is not confirmed until the applicable arrangement is accepted.',
      ],
    },
    {
      title: 'Can you assist with landing or overflight permits?',
      paragraphs: [
        'We can discuss coordination requirements for relevant aviation permissions. Issuance and approval remain with the responsible authorities.',
      ],
    },
    {
      title: 'Do you offer flight support outside Kenya?',
      paragraphs: [
        'You may submit enquiries involving other destinations. Availability and the scope of support must be confirmed for each location.',
      ],
    },
    {
      title: 'Is flight support available at short notice?',
      paragraphs: [
        'Urgent requests may be submitted, but acceptance depends on service availability, operating conditions, and the time needed to complete the necessary arrangements.',
      ],
    },
  ],
  ctaTitle: 'Tell Us About Your Next Operation.',
  ctaCopy: [
    'Share the flight details, destination, proposed schedule, and ground or operational support required.',
    'Our team can assess the enquiry and discuss suitable arrangements.',
  ],
  ctaLabel: 'Request Flight Support',
  disclaimer:
    'Service availability and aviation permissions must be confirmed before operational commitments are made.',
};

export function FlightSupport() {
  return <ServicePageLayout content={content} />;
}
