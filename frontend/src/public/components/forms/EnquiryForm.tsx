import { TelephoneField } from './TelephoneField';
import { useEffect, useState, type FormEvent } from 'react';
import {
  enquiryServices,
  fieldsForEnquiry,
  enquiryInputSchema,
  type EnquiryService,
} from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';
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
export function EnquiryForm({ service = 'general' }: { service?: EnquiryService }) {
  const [chosen, setChosen] = useState(service),
    [details, setDetails] = useState<Record<string, string>>({
      charterType: 'passenger',
      timeZone: 'Africa/Nairobi',
    }),
    [options, setOptions] = useState<{
      privacyVersion: string;
      retentionDays: number;
      available: boolean;
    }>(),
    [notice, setNotice] = useState(''),
    [errors, setErrors] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false),
    [reference, setReference] = useState(''),
    [submissionId, setSubmissionId] = useState('');
  useEffect(() => {
    setSubmissionId(crypto.randomUUID());
    fetch('/api/v1/enquiries/options')
      .then(async (r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setOptions)
      .catch(() => setNotice('The form is unavailable. Please use the contact details below.'));
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !options) return;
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
      setReference(result.reference);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to submit. Your details are retained; try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  const label = (key: string, title: string, control: React.ReactNode) => (
    <label key={key} className="field-label">
      {title}
      {control}
      {errors[key] && (
        <span className="text-sm font-normal text-red-800" id={`${service}-${key}-error`}>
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
            className="form-control"
            value={chosen}
            onChange={(e) => {
              setChosen(e.target.value as EnquiryService);
              setDetails({ charterType: 'passenger', timeZone: 'Africa/Nairobi' });
            }}
          >
            {enquiryServices.map((s) => (
              <option key={s} value={s}>
                {enquiryServiceLabels[s]}
              </option>
            ))}
          </select>,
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
              name={f.key}
              placeholder={fieldHints[f.key]}
              type={f.type ?? 'text'}
              required={f.required}
              maxLength={f.key === 'email' ? 254 : 160}
              autoComplete={
                f.key === 'name' ? 'name' : f.key === 'email' ? 'email' : 'organization'
              }
              aria-invalid={!!errors[f.key]}
            />,
          ),
        )}
        <TelephoneField error={errors.phone} />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {fieldsForEnquiry(chosen, details).map((f) =>
          label(
            `details.${f.key}`,
            f.label + (f.optional ? ' (optional)' : ''),
            f.options ? (
              <select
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
              >
                {f.options.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea
                className="form-control"
                rows={3}
                placeholder={fieldHints[f.key] ?? `Describe your ${f.label.toLowerCase()}`}
                required={!f.optional}
                maxLength={2000}
                value={details[f.key] ?? ''}
                onChange={(e) => setDetails({ ...details, [f.key]: e.target.value })}
              />
            ) : (
              <>
                <input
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
        />,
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
          <input className="mt-1" type="checkbox" name="consent" required />I agree to be contacted
          about this enquiry and acknowledge the privacy information below.
        </span>,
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
        {options
          ? `Enquiries are retained for ${options.retentionDays} days in this environment.`
          : 'Loading privacy information…'}{' '}
        <a className="underline hover:text-brand" href="/privacy-policy">
          Read our Privacy Policy.
        </a>
      </p>
      {notice && (
        <p role="alert" className="text-sm text-red-800">
          {notice}
        </p>
      )}
      {options && !options.available && (
        <p role="status">
          Online enquiries are not yet available. Please contact the company directly.
        </p>
      )}
      <button className="button-primary" disabled={busy || !options?.available}>
        {busy ? 'Submitting…' : 'Submit enquiry'}
      </button>
    </form>
  );
}
