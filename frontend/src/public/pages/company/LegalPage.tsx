import { Heading } from '../../../shared/ui/Heading';

type LegalSection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
};

const privacySections: LegalSection[] = [
  {
    title: 'Who is responsible for your information',
    paragraphs: [
      'Long Wing Express Limited is responsible for the personal information described in this notice. We are based in Nairobi, Kenya. Questions or privacy requests can be sent to info@longwingexpress.com.',
    ],
  },
  {
    title: 'Information we collect',
    paragraphs: [
      'The information we receive depends on how you use the website and the service you ask about.',
    ],
    items: [
      'Contact details, including your name, organisation, email address and telephone number.',
      'Enquiry and quotation details, such as cargo, route, dates, aircraft, operational support, leasing or consultancy requirements.',
      'Messages, correspondence, enquiry status and follow-up notes created while our team handles your request.',
      'Files or images you choose to provide where an upload is available.',
      'Your mailing-list choice, consent date and email preferences when you opt in to company updates.',
      'Technical and security information needed to operate and protect the website, such as request records, submission identifiers and rate-limit information.',
      'Staff account and activity information for authorised users of the administration area.',
    ],
  },
  {
    title: 'How we use information',
    items: [
      'Assess, respond to and manage enquiries, quote requests and service discussions.',
      'Communicate about a request and provide relevant operational follow-up.',
      'Send selected articles and company updates when you have given optional mailing-list consent.',
      'Maintain service, security, audit and fraud-prevention records.',
      'Operate the website, publish approved content and improve its reliability and usability.',
      'Meet legal, regulatory, accounting or dispute-resolution obligations.',
    ],
    paragraphs: [
      'Depending on the circumstances, processing is based on your request before a possible contract, performance of an agreement, a legal obligation, consent, or our legitimate business interests where those interests do not override your rights.',
    ],
  },
  {
    title: 'Who receives information',
    paragraphs: [
      'Access is limited to authorised Long Wing personnel who need the information for their role. We may also use service providers for hosting, database services, email delivery and media storage or optimisation. These providers process information for the service they supply to us. We may disclose information where the law requires it, to protect legal rights, or as part of a properly managed business transaction.',
      'Some providers may process information outside Kenya. Where that happens, Long Wing will use the safeguards required by applicable data-protection law.',
    ],
  },
  {
    title: 'Retention',
    paragraphs: [
      'The enquiry form shows the applicable retention period before submission. We keep other records only as long as needed for the purpose collected, an active business relationship, legal or accounting requirements, security, or the resolution of a dispute. Retention periods may differ by record type. When information is no longer required, it is deleted, anonymised or securely isolated in line with the applicable process.',
    ],
  },
  {
    title: 'Your choices and rights',
    paragraphs: [
      'Subject to the Data Protection Act, 2019 and applicable regulations, you may ask to be informed about our use of your information, request access, object to or restrict certain processing, ask for inaccurate information to be corrected, request deletion where applicable, or request portability where the law provides it. We may need to verify your identity before acting on a request.',
      'You may also raise a concern with Kenya’s Office of the Data Protection Commissioner.',
    ],
  },
  {
    title: 'Security, children and external links',
    paragraphs: [
      'We use organisational and technical safeguards appropriate to the information and the service. No internet transmission or storage system can be guaranteed completely secure.',
      'This business website is not directed to children. Please do not submit a child’s personal information unless it is necessary, lawful and you are authorised to do so.',
      'Links to third-party websites are provided for convenience. Their privacy practices are governed by their own notices.',
    ],
  },
  {
    title: 'Updates and contact',
    paragraphs: [
      'We may update this notice when our services, providers or legal obligations change. The effective date on this page identifies the current version.',
      'For a privacy request or question, email info@longwingexpress.com or contact Long Wing Express Limited in Nairobi, Kenya. You can learn about data-subject rights or lodge a complaint through the Office of the Data Protection Commissioner at odpc.go.ke.',
    ],
  },
];

const termsSections: LegalSection[] = [
  {
    title: 'Using this website',
    paragraphs: [
      'These terms govern use of the Long Wing Express website. By using the site, you agree to use it lawfully and in a way that does not damage the site, interfere with another user, compromise security, or attempt unauthorised access to systems or information.',
    ],
  },
  {
    title: 'Enquiries, quotations and services',
    paragraphs: [
      'Website content and an enquiry acknowledgement are informational only. Sending an enquiry does not confirm a price, capacity, route, aircraft, schedule, availability or booking.',
      'A service is confirmed only through the applicable written quotation, agreement or booking confirmation issued by an authorised Long Wing representative and accepted in accordance with its terms. Service-specific conditions, carrier or operator terms, cargo restrictions, documentation requirements, permits and applicable law may also apply.',
    ],
  },
  {
    title: 'Information you provide',
    paragraphs: [
      'You are responsible for ensuring that information you submit is accurate, current and lawful to share. Do not submit unlawful material, malicious files, unnecessary sensitive information, medical records through emergency or charter enquiry fields, or information about another person unless you are authorised to provide it.',
    ],
  },
  {
    title: 'Website content and intellectual property',
    paragraphs: [
      'Unless stated otherwise, the website, its original text, design, graphics and Long Wing branding are owned by or licensed to Long Wing Express Limited. You may view and print reasonable extracts for your own legitimate business use. You may not copy, republish, sell, alter or use the content or branding commercially without written permission.',
      'Third-party names, marks and content remain the property of their respective owners. Their appearance does not grant any licence or necessarily establish a current commercial relationship.',
    ],
  },
  {
    title: 'Accuracy, availability and external websites',
    paragraphs: [
      'We aim to keep published information useful and current, but aviation, cargo, regulatory and operational conditions can change. Website content should not replace a service-specific assessment or written confirmation. We may update, suspend or remove website features without notice where reasonably necessary.',
      'External links are provided for convenience. Long Wing does not control and is not responsible for third-party websites, services or content.',
    ],
  },
  {
    title: 'Responsibility',
    paragraphs: [
      'To the extent permitted by law, Long Wing is not responsible for loss caused solely by reliance on general website information, unavailable website features, or third-party content. Nothing in these terms excludes or limits responsibility that cannot lawfully be excluded or limited. Any confirmed service is governed by its own agreed terms.',
    ],
  },
  {
    title: 'Privacy',
    paragraphs: [
      'Our Privacy Policy explains how we handle personal information submitted through this website. It forms part of the information you should review before sending an enquiry.',
    ],
  },
  {
    title: 'Governing law, changes and contact',
    paragraphs: [
      'These website terms are governed by the laws of Kenya. Kenyan courts have jurisdiction over disputes relating to website use, subject to any mandatory law or separately agreed dispute process that applies.',
      'We may update these terms when the website, our services or legal requirements change. Continued use after an update is subject to the revised terms shown here.',
      'Questions about these terms can be sent to info@longwingexpress.com or addressed to Long Wing Express Limited in Nairobi, Kenya.',
    ],
  },
];

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const privacy = type === 'privacy';
  const sections = privacy ? privacySections : termsSections;

  return (
    <section className="site-container py-12 md:py-16">
      <nav className="flex items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
        <a className="hover:text-brand" href="/">
          Home
        </a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{privacy ? 'Privacy Policy' : 'Terms of Use'}</span>
      </nav>

      <header className="mt-8 max-w-3xl border-b border-line pb-8">
        <p className="eyebrow">LEGAL INFORMATION</p>
        <Heading level={1} className="mt-3">
          {privacy ? 'Privacy Policy' : 'Terms of Use'}
        </Heading>
        <p className="mt-4 leading-relaxed text-muted">
          {privacy
            ? 'How Long Wing Express Limited collects, uses, shares and protects personal information.'
            : 'The conditions that apply when you access and use the Long Wing Express website.'}
        </p>
        <p className="mt-4 text-sm font-medium">Effective 19 October 2026</p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
        <div className="max-w-3xl">
          {sections.map((section) => (
            <section className="border-b border-line py-7 first:pt-0" key={section.title}>
              <Heading level={2}>{section.title}</Heading>
              {section.paragraphs?.map((paragraph) => (
                <p className="mt-4 leading-7 text-muted" key={paragraph}>
                  {paragraph}
                </p>
              ))}
              {section.items && (
                <ul className="mt-4 list-disc space-y-3 pl-5 leading-7 text-muted">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <aside className="h-fit border-t-2 border-brand pt-5 lg:sticky lg:top-36">
          <p className="text-sm font-semibold">Related information</p>
          <a className="nav-link mt-4" href={privacy ? '/terms-of-use' : '/privacy-policy'}>
            {privacy ? 'Read our Terms of Use' : 'Read our Privacy Policy'}
          </a>
          <a className="nav-link mt-3" href="/contact">
            Contact Long Wing
          </a>
          {privacy && (
            <a
              className="nav-link mt-3"
              href="https://www.odpc.go.ke/rights-of-a-data-subject/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Data-subject rights at ODPC
            </a>
          )}
        </aside>
      </div>
    </section>
  );
}
