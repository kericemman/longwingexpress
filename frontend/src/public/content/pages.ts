import type { SearchResults } from '@longwing/shared';
import type {
  PublicArticle,
  PublicStatistic,
  PublicTeam,
  PublicCaseStudy,
  PublicReport,
  PublicPartner,
  PublicTestimonial,
} from '@longwing/shared';
import type { EnquiryService } from '@longwing/shared';
import services from './services.json';
export { services };
export type PageKind =
  | 'home'
  | 'service'
  | 'library'
  | 'company'
  | 'contact'
  | 'solutions'
  | 'not_found'
  | 'admin'
  | 'article'
  | 'statistics'
  | 'entry'
  | 'search'
  | 'quote'
  | 'legal'
  | 'testimonial'
  | 'testimonial-consent'
  | 'testimonial-terms';
export type EnquiryOptions = {
  privacyVersion: string;
  retentionDays: number;
  available: boolean;
};
export type SitePage = {
  kind: PageKind;
  search?: SearchResults;
  searchInvalid?: boolean;
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  paragraphs: string[];
  status: number;
  articles?: PublicArticle[];
  articlePage?: number;
  articleTotal?: number;
  article?: PublicArticle;
  unavailable?: boolean;
  statistics?: PublicStatistic[];
  performanceReportPath?: string;
  partners?: PublicPartner[];
  testimonials?: PublicTestimonial[];
  entries?: (PublicTeam | PublicCaseStudy | PublicReport)[];
  entry?: PublicTeam | PublicCaseStudy | PublicReport;
  entryPage?: number;
  entryTotal?: number;
  enquiryService?: EnquiryService;
  enquiryOptions?: EnquiryOptions;
};
export function resolvePage(url: string): SitePage {
  const requestedUrl = new URL(url, 'http://localhost');
  const path = requestedUrl.pathname;
  const common = { path, paragraphs: [], status: 200 };
  if (
    path === '/admin' ||
    /^\/admin\/(articles|statistics|team|case-studies|reports|partners|testimonials|dashboard|enquiries|profile)$/.test(
      path,
    )
  )
    return {
      ...common,
      kind: 'admin',
      title: 'Staff workspace',
      seoTitle: 'Staff Workspace | Long Wing Express',
      description: 'Authorized staff workspace.',
    };
  if (path === '/search')
    return {
      ...common,
      kind: 'search',
      title: 'Search Long Wing',
      seoTitle: 'Search | Long Wing Express',
      description: 'Find published articles, case studies, company reports and team profiles.',
    };
  if (path === '/privacy-policy')
    return {
      ...common,
      kind: 'legal',
      title: 'Privacy Policy',
      seoTitle: 'Privacy Policy | Long Wing Express',
      description:
        'Learn how Long Wing Express Limited collects, uses, shares and protects personal information.',
    };
  if (path === '/terms-of-use')
    return {
      ...common,
      kind: 'legal',
      title: 'Terms of Use',
      seoTitle: 'Terms of Use | Long Wing Express',
      description: 'Read the terms that apply when using the Long Wing Express website.',
    };
  if (/^\/testimonial\/[a-f0-9]{64}$/.test(path))
    return {
      ...common,
      kind: 'testimonial',
      title: 'Share your experience',
      seoTitle: 'Private Testimonial Form | Long Wing Express',
      description: 'Private client testimonial submission form.',
    };
  if (path === '/testimonial-consent')
    return {
      ...common,
      kind: 'testimonial-consent',
      title: 'Testimonial publication consent',
      seoTitle: 'Testimonial Consent | Long Wing Express',
      description: 'Printable consent form for client testimonials.',
    };
  if (path === '/testimonial-terms')
    return {
      ...common,
      kind: 'testimonial-terms',
      title: 'Testimonial Use Terms',
      seoTitle: 'Testimonial Use Terms | Long Wing Express',
      description: 'How Long Wing Express reviews and uses client testimonials.',
    };
  if (path === '/request-quote') {
    const requestedService = requestedUrl.searchParams.get('service');
    const serviceNames: Partial<Record<EnquiryService, string>> = {
      'air-freight': 'Air Freight',
      'air-charter': 'Air Charter',
      gsa: 'Airline Representation',
      'flight-support': 'Flight Support',
      'aircraft-leasing': 'Aircraft Leasing',
      consultancy: 'Transport Consultancy',
    };
    const enquiryService = Object.hasOwn(serviceNames, requestedService ?? '')
      ? (requestedService as EnquiryService)
      : 'air-freight';
    const enquiryTitles: Partial<Record<EnquiryService, string>> = {
      'air-freight': 'Request an Air Freight Quote',
      'air-charter': 'Request an Air Charter Quote',
      gsa: 'Discuss Airline Representation',
      'flight-support': 'Request Flight Support',
      'aircraft-leasing': 'Discuss Aircraft Leasing',
      consultancy: 'Request a Consultancy Discussion',
    };
    return {
      ...common,
      kind: 'quote',
      enquiryService,
      title: enquiryTitles[enquiryService] ?? 'Send a Service Enquiry',
      seoTitle: `${serviceNames[enquiryService]} Enquiry | Long Wing Express`,
      description:
        'Share your requirements with Long Wing Express so the appropriate service options can be assessed.',
    };
  }
  if (path === '/statistics')
    return {
      ...common,
      kind: 'statistics',
      title: 'Company statistics',
      seoTitle: 'Company Statistics | Long Wing Express',
      description:
        'Published Long Wing Express figures with reporting periods, sources and context.',
    };
  if (path === '/')
    return {
      ...common,
      kind: 'home',
      title: 'Your Cargo Has a Destination. Your Business Has a Deadline.',
      seoTitle: 'Air Freight & Logistics Services in Kenya | Long Wing Express',
      description:
        'Air freight and logistics services in Kenya for commercial, urgent and specialised cargo. Explore cargo solutions and request a quote from Long Wing Express.',
    };
  if (path === '/air-freight')
    return {
      ...common,
      kind: 'service',
      title: 'Air Freight Solutions Built Around Your Cargo Requirements.',
      seoTitle: 'Air Freight Services in Kenya | Long Wing Express',
      description:
        'Explore air freight services from Nairobi for commercial, urgent and specialised cargo. Discuss your shipment requirements and request a quote.',
    };
  const service = services.find((s) => s.path === path);
  if (service)
    return {
      ...common,
      ...service,
      kind: 'service',
      description: service.paragraphs.join(' ').slice(0, 155),
    };
  const library = {
    '/articles': 'Articles',
    '/case-studies': 'Case studies',
    '/reports': 'Company reports',
    '/team': 'Our team',
  }[path as '/articles'];
  if (library)
    return {
      ...common,
      kind: 'library',
      title: library,
      seoTitle: `${library} | Long Wing Express`,
      description: `Explore Long Wing Express ${library.toLowerCase()}.`,
    };
  if (path === '/about-us')
    return {
      ...common,
      kind: 'company',
      title: 'Built on Experience. Growing Through Every Shipment.',
      seoTitle: 'About Us | Long Wing Express',
      description: 'Learn about Long Wing Express, founded in Nairobi in 2023.',
      paragraphs: [
        'Long Wing Express Limited was founded in Nairobi, Kenya, in 2023. But the experience behind the company goes back much further.',
        'Its founder and Managing Director, Charles Simiyu, brought more than 25 years of experience in aviation, air cargo, and logistics into the business.',
      ],
    };
  if (path === '/contact')
    return {
      ...common,
      kind: 'contact',
      title: 'Get in touch',
      seoTitle: 'Contact Long Wing Express | Cargo & Aviation Enquiries',
      description: 'Contact Long Wing Express to discuss your cargo and aviation requirements.',
    };
  if (path === '/services')
    return {
      ...common,
      kind: 'solutions',
      title: 'Our services and solutions',
      seoTitle: 'Cargo & Aviation Solutions | Long Wing Express',
      description:
        'Explore air freight, charter, airline representation, flight support, leasing and transport consultancy.',
    };
  return {
    ...common,
    kind: 'not_found',
    status: 404,
    title: 'Page not found',
    seoTitle: 'Page Not Found | Long Wing Express',
    description: 'The page you requested could not be found.',
  };
}
