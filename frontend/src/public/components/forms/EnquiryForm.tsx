import { TelephoneField } from './TelephoneField';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  enquiryServices,
  fieldsForEnquiry,
  enquiryInputSchema,
  type EnquiryService,
} from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';
import type { EnquiryOptions } from '../../content/pages';
const fieldHints: Record<string, string> = {
  name: 'e.g. Jane Mwangi',
  organisation: 'e.g. Your company or organisation',
  email: 'e.g. name@company.com',
  origin: 'e.g. Nairobi, Kenya (NBO)',
  destination: 'e.g. Juba, South Sudan (JUB)',
  commodity: 'e.g. Aircraft spare parts, 3 cartons',
  weightKg: 'e.g. 250.5',
  airline: 'Enter your airline’s name',
  position: 'e.g. Operations Manager',
  representationScope: 'Describe the market, services and representation support you need.',
  aircraftType: 'e.g. Boeing 737-800',
  registration: 'e.g. 5Y-ABC',
  supportServices: 'e.g. Ground handling, fueling coordination or permit assistance',
  timeZone: 'e.g. Africa/Nairobi',
  intendedUse: 'e.g. Passenger services or cargo operations',
  capacity: 'e.g. 50 passengers or 10 tonnes of cargo',
  leaseTerm: 'e.g. 12 months',
  region: 'e.g. East Africa',
  consultancyArea: 'e.g. Fleet planning or logistics operations',
  desiredOutcome: 'Describe the improvement or result you want to achieve.',
  projectTiming: 'e.g. Start next month; complete within 3 months',
  passengers: 'e.g. 12',
  emergencyRequirement:
    'Describe the aviation assistance needed. Do not include patient or clinical details.',
  missionRequirements: 'Describe the mission, passenger count and cargo requirements.',
};
const enquiryServiceLabels: Record<EnquiryService, string> = {
  general: 'General Enquiry',
  'air-freight': 'Air Freight',
  'air-charter': 'Air Charter',
  gsa: 'Airline Representation (GSA)',
  'flight-support': 'Flight Support',
  'aircraft-leasing': 'Aircraft Leasing',
  consultancy: 'Transport Consultancy',
};
export function EnquiryForm({
  service = 'general',
  enquiryOptions,
}: {
  service?: EnquiryService;
  enquiryOptions?: EnquiryOptions;
}) {
  const [chosen, setChosen] = useState(service),
    [details, setDetails] = useState<Record<string, string>>({
      charterType: 'passenger',
      timeZone: 'Africa/Nairobi',
    }),
    [options, setOptions] = useState<EnquiryOptions | undefined>(enquiryOptions),
    [privacyLoading, setPrivacyLoading] = useState(!enquiryOptions),
    [notice, setNotice] = useState(''),
    [errors, setErrors] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false),
    [reference, setReference] = useState(''),
    [submissionId, setSubmissionId] = useState('');
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const fieldId = (key: string) => `${service}-${key.replaceAll('.', '-')}`;
  useEffect(() => {
    setSubmissionId(crypto.randomUUID());
    if (enquiryOptions) return;
    let active = true;
    fetch('/api/v1/enquiries/options')
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const result = (await r.json()) as EnquiryOptions;
        if (
          typeof result.privacyVersion !== 'string' ||
          typeof result.retentionDays !== 'number' ||
          typeof result.available !== 'boolean'
        )
          throw new Error();
        return result;
      })
      .then((result) => {
        if (active) setOptions(result);
      })
      .catch(() => {
        if (active) setNotice('Privacy information is unavailable. Please contact us directly.');
      })
      .finally(() => {
        if (active) setPrivacyLoading(false);
      });
    return () => {
      active = false;
    };
  }, [enquiryOptions]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !options?.available) return;
    const data = new FormData(event.currentTarget);
    const input = {
      submissionId,
      service: chosen,
      name: String(data.get('name') ?? ''),
      organisation: String(data.get('organisation') ?? ''),
      email: String(data.get('email') ?? ''),
      phone: String(data.get('phone') ?? ''),
      message: String(data.get('message') ?? ''),
      details,
      consent: data.get('consent') === 'on',
      marketingConsent: data.get('marketingConsent') === 'on',
      privacyVersion: options.privacyVersion,
      sourcePath: location.pathname,
      website: String(data.get('website') ?? ''),
    };
    const parsed = enquiryInputSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.'), i.message])));
      setNotice('Check the highlighted fields.');
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }
    setBusy(true);
    setErrors({});
    setNotice('');
    try {
      const response = await fetch('/api/v1/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(
          Object.fromEntries(
            (result.error?.fields ?? []).map((f: { path: string; message: string }) => [
              f.path,
              f.message,
            ]),
          ),
        );
        throw new Error(
          result.error?.message ?? 'Your request was not accepted. Please try again.',
        );
      }
      if (result.accepted !== true || typeof result.reference !== 'string' || !result.reference)
        throw new Error('The server did not confirm receipt. Please try again.');
      setReference(result.reference);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to submit. Your details remain in the form; please try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  const label = (key: string, title: string, control: React.ReactNode, required = false) => (
    <label key={key} className="field-label">
      {title}
      {required && (
        <span className="ml-1 text-red-700" aria-hidden="true">
          *
        </span>
      )}
      {control}
      {errors[key] && (
        <span className="text-sm font-normal text-red-800" id={`${fieldId(key)}-error`}>
          {errors[key]}
        </span>
      )}
    </label>
  );
  if (reference)
    return (
      <div className="mt-6 max-w-3xl rounded-xl border border-brand bg-soft p-6" role="status">
        <Heading>
          {chosen === 'air-charter'
            ? 'Your Charter Enquiry Has Been Received.'
            : 'Your enquiry has been received.'}
        </Heading>
        <p className="mt-4">
          Thank you for contacting Long Wing Express. Our team will review your request and contact
          you about the next steps.
        </p>
        <p className="mt-4 font-semibold">Reference: {reference}</p>
        <p className="mt-3 text-sm text-muted">
          This acknowledgement does not confirm a price, aircraft availability or a booking.
        </p>
        <button
          className="button-secondary mt-5"
          onClick={() => {
            setReference('');
            setSubmissionId(crypto.randomUUID());
            setDetails({ charterType: 'passenger', timeZone: 'Africa/Nairobi' });
          }}
        >
          Start another enquiry
        </button>
      </div>
    );
  return (
    <form
      className="mt-7 max-w-3xl space-y-6 rounded-xl border border-line bg-white p-5 md:p-7"
      onSubmit={submit}
    >
      {service === 'general' &&
        label(
          'service',
          'Service',
          <select
            id={fieldId('service')}
            aria-describedby={errors.service ? `${fieldId('service')}-error` : undefined}
            className="form-control"
            value={chosen}
            onChange={(e) => {
              setChosen(e.target.value as EnquiryService);
              setDetails({ charterType: 'passenger', timeZone: 'Africa/Nairobi' });
              setErrors({});
              setNotice('');
            }}
          >
            {enquiryServices.map((s) => (
              <option key={s} value={s}>
                {enquiryServiceLabels[s]}
              </option>
            ))}
          </select>,
          true,
        )}
      <div className="grid gap-5 md:grid-cols-2">
        {[
          { key: 'name', title: 'Full name', required: true },
          { key: 'organisation', title: 'Organisation (optional)' },
          { key: 'email', title: 'Email', type: 'email', required: true },
        ].map((f) =>
          label(
            f.key,
            f.title,
            <input
              className="form-control"
              id={fieldId(f.key)}
              name={f.key}
              placeholder={fieldHints[f.key]}
              type={f.type ?? 'text'}
              required={f.required}
              maxLength={f.key === 'email' ? 254 : 160}
              autoComplete={
                f.key === 'name' ? 'name' : f.key === 'email' ? 'email' : 'organization'
              }
              aria-invalid={!!errors[f.key]}
              aria-describedby={errors[f.key] ? `${fieldId(f.key)}-error` : undefined}
            />,
            f.required,
          ),
        )}
        <TelephoneField error={errors.phone} id={fieldId('phone')} />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {fieldsForEnquiry(chosen, details).map((f) =>
          label(
            `details.${f.key}`,
            f.label + (f.optional ? ' (optional)' : ''),
            f.options ? (
              <select
                id={fieldId(`details.${f.key}`)}
                className="form-control"
                value={details[f.key] ?? f.options[0]}
                onChange={(e) =>
                  setDetails({
                    ...details,
                    [f.key]: e.target.value,
                    ...(f.key === 'charterType'
                      ? { passengers: '', emergencyRequirement: '', missionRequirements: '' }
                      : {}),
                  })
                }
                aria-invalid={!!errors[`details.${f.key}`]}
                aria-describedby={
                  errors[`details.${f.key}`] ? `${fieldId(`details.${f.key}`)}-error` : undefined
                }
              >
                {f.options.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea
                id={fieldId(`details.${f.key}`)}
                className="form-control"
                rows={3}
                placeholder={fieldHints[f.key] ?? `Describe your ${f.label.toLowerCase()}`}
                required={!f.optional}
                maxLength={2000}
                aria-invalid={!!errors[`details.${f.key}`]}
                aria-describedby={
                  errors[`details.${f.key}`] ? `${fieldId(`details.${f.key}`)}-error` : undefined
                }
                value={details[f.key] ?? ''}
                onChange={(e) => setDetails({ ...details, [f.key]: e.target.value })}
              />
            ) : (
              <>
                <input
                  id={fieldId(`details.${f.key}`)}
                  className="form-control"
                  type={f.type ?? 'text'}
                  placeholder={fieldHints[f.key] ?? `Enter ${f.label.toLowerCase()}`}
                  step={f.key === 'weightKg' ? '0.001' : undefined}
                  min={
                    f.type === 'number'
                      ? f.key === 'weightKg'
                        ? '0.001'
                        : '1'
                      : f.type === 'date'
                        ? new Date().toISOString().slice(0, 10)
                        : undefined
                  }
                  required={!f.optional}
                  value={details[f.key] ?? ''}
                  maxLength={2000}
                  aria-invalid={!!errors[`details.${f.key}`]}
                  aria-describedby={
                    errors[`details.${f.key}`] ? `${fieldId(`details.${f.key}`)}-error` : undefined
                  }
                  onChange={(e) => setDetails({ ...details, [f.key]: e.target.value })}
                />
                {(f.type === 'date' || f.type === 'datetime-local') && (
                  <span className="mt-2 text-xs font-normal text-muted">
                    {f.type === 'datetime-local'
                      ? 'Choose the date and local time; specify the time zone below.'
                      : 'Choose your preferred date using the date picker.'}
                  </span>
                )}
              </>
            ),
            !f.optional,
          ),
        )}
      </div>
      {chosen === 'air-charter' && details.charterType === 'emergency' && (
        <p className="text-sm text-muted">
          This form is not an emergency response channel. Do not include patient records or clinical
          details.
        </p>
      )}
      {label(
        'message',
        chosen === 'consultancy'
          ? 'Business challenge and requirements'
          : chosen === 'general'
            ? 'Requirements'
            : 'Additional requirements (optional)',
        <textarea
          id={fieldId('message')}
          className="form-control"
          name="message"
          placeholder={
            chosen === 'air-freight'
              ? 'e.g. Package dimensions, temperature requirements, fragile items or shipment urgency'
              : chosen === 'consultancy'
                ? 'Describe your current challenge, goals and the advice you need.'
                : chosen === 'general'
                  ? 'Tell us which service you need and the key details of your request.'
                  : 'Add any timing, handling or other requirements our team should know.'
          }
          rows={4}
          minLength={['general', 'consultancy'].includes(chosen) ? 20 : undefined}
          maxLength={4000}
          required={['general', 'consultancy'].includes(chosen)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${fieldId('message')}-error` : undefined}
        />,
        ['general', 'consultancy'].includes(chosen),
      )}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {label(
        'consent',
        'Privacy acknowledgement',
        <span className="flex items-start gap-3 text-sm font-normal">
          <input
            className="mt-1"
            id={fieldId('consent')}
            type="checkbox"
            name="consent"
            required
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${fieldId('consent')}-error` : undefined}
          />
          I agree to be contacted about this enquiry and acknowledge the privacy information below.
        </span>,
        true,
      )}
      <label className="mailing-consent-row">
        <input className="mt-1" type="checkbox" name="marketingConsent" />
        <span>
          Email me selected Long Wing Express articles and company updates. This is optional and I
          can unsubscribe at any time.
        </span>
      </label>
      <p className="text-sm leading-relaxed text-muted">
        We use your contact and enquiry details to assess and follow up your request. Authorized
        handlers can access this information.{' '}
        {privacyLoading
          ? 'Loading privacy information…'
          : options?.available
            ? `Enquiries are retained for ${options.retentionDays} days.`
            : 'Online enquiries are temporarily unavailable. Please contact Long Wing Express directly.'}{' '}
        <a className="underline hover:text-brand" href="/privacy-policy">
          Read our Privacy Policy.
        </a>
      </p>
      {!options?.available && !privacyLoading && (
        <p className="text-sm text-red-800" role="status">
          {notice ||
            'Online enquiries are not available yet. Please email info@longwingexpress.com or call +254 733 444 775.'}
        </p>
      )}
      {notice && Object.keys(errors).length > 0 && (
        <div ref={errorSummaryRef} className="enquiry-error-summary" role="alert" tabIndex={-1}>
          <p className="font-semibold">{notice}</p>
          <ul>
            {Object.entries(errors).map(([key, message]) => (
              <li key={key}>
                <a href={`#${fieldId(key)}`}>{message}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        className="button-primary min-h-11 w-full sm:w-auto"
        disabled={busy || !options?.available}
      >
        {busy ? 'Submitting…' : 'Submit enquiry'}
      </button>
    </form>
  );
}
