import { isPossiblePhoneNumber, parsePhoneNumberFromString } from './phone.js';
import { z } from 'zod';
export const enquiryServices = [
  'air-freight',
  'air-charter',
  'gsa',
  'flight-support',
  'aircraft-leasing',
  'consultancy',
  'general',
] as const;
export type EnquiryService = (typeof enquiryServices)[number];
export type EnquiryField = {
  key: string;
  label: string;
  type?: string;
  optional?: boolean;
  options?: string[];
};
export const enquiryFields: Record<EnquiryService, EnquiryField[]> = {
  'air-freight': [
    { key: 'origin', label: 'Origin' },
    { key: 'destination', label: 'Destination' },
    { key: 'commodity', label: 'Commodity / cargo description' },
    { key: 'weightKg', label: 'Estimated weight (kg)', type: 'number' },
    { key: 'readyDate', label: 'Cargo ready date', type: 'date', optional: true },
  ],
  'air-charter': [
    {
      key: 'charterType',
      label: 'Charter type',
      options: ['passenger', 'private', 'emergency', 'humanitarian'],
    },
    { key: 'origin', label: 'Departure point' },
    { key: 'destination', label: 'Destination' },
    { key: 'departureDate', label: 'Preferred departure date', type: 'date', optional: true },
  ],
  gsa: [
    { key: 'airline', label: 'Airline' },
    { key: 'position', label: 'Your position' },
    { key: 'representationScope', label: 'Representation requirements', type: 'textarea' },
  ],
  'flight-support': [
    { key: 'aircraftType', label: 'Aircraft type' },
    { key: 'registration', label: 'Aircraft registration' },
    { key: 'origin', label: 'Origin airport / code' },
    { key: 'destination', label: 'Destination airport / code' },
    { key: 'supportServices', label: 'Requested services', type: 'textarea' },
    { key: 'arrivalTime', label: 'Intended arrival (local time)', type: 'datetime-local' },
    { key: 'departureTime', label: 'Intended departure (local time)', type: 'datetime-local' },
    { key: 'timeZone', label: 'Time zone (e.g. Africa/Nairobi)' },
  ],
  'aircraft-leasing': [
    { key: 'position', label: 'Your position' },
    { key: 'aircraftType', label: 'Aircraft category / type' },
    { key: 'intendedUse', label: 'Intended use' },
    { key: 'capacity', label: 'Desired capacity' },
    { key: 'leaseTerm', label: 'Lease term' },
    { key: 'region', label: 'Operating region' },
    { key: 'startDate', label: 'Proposed start date', type: 'date' },
  ],
  consultancy: [
    { key: 'position', label: 'Job title', optional: true },
    { key: 'consultancyArea', label: 'Consultancy area' },
    { key: 'desiredOutcome', label: 'Desired outcome', type: 'textarea' },
    { key: 'projectTiming', label: 'Expected project timing' },
  ],
  general: [],
};
export function fieldsForEnquiry(service: EnquiryService, details: Record<string, string> = {}) {
  const fields = [...enquiryFields[service]];
  if (service === 'air-charter')
    fields.push(
      details.charterType === 'emergency'
        ? {
            key: 'emergencyRequirement',
            label: 'Nature of request (no patient details)',
            type: 'textarea',
          }
        : details.charterType === 'humanitarian'
          ? {
              key: 'missionRequirements',
              label: 'Mission and passenger or cargo requirements',
              type: 'textarea',
            }
          : { key: 'passengers', label: 'Number of passengers', type: 'number' },
    );
  return fields;
}
const allowedKeys = new Set([
  ...Object.values(enquiryFields)
    .flat()
    .map((f) => f.key),
  'passengers',
  'emergencyRequirement',
  'missionRequirements',
]);
export const enquiryInputSchema = z
  .object({
    submissionId: z.string().uuid(),
    service: z.enum(enquiryServices),
    name: z.string().trim().min(2).max(100),
    organisation: z.string().trim().max(160).default(''),
    email: z
      .email()
      .max(254)
      .transform((v) => v.toLowerCase()),
    phone: z
      .string()
      .trim()
      .max(40)
      .default('')
      .refine(
        (value) => !value || (value.startsWith('+') && isPossiblePhoneNumber(value)),
        'Enter a complete telephone number with its country code.',
      )
      .transform((value) => (value ? (parsePhoneNumberFromString(value)?.number ?? value) : '')),
    message: z.string().trim().max(4000).default(''),
    details: z
      .record(z.string(), z.string().trim().max(2000))
      .refine((d) => Object.keys(d).every((k) => allowedKeys.has(k)), 'Unsupported enquiry field.'),
    consent: z.literal(true),
    marketingConsent: z.boolean().default(false),
    privacyVersion: z.string().min(1).max(80),
    sourcePath: z
      .string()
      .regex(/^\/[a-zA-Z0-9/_.-]*$/)
      .max(200),
    website: z.string().max(200).default(''),
  })
  .strict()
  .transform((data) => ({
    ...data,
    details: Object.fromEntries(
      fieldsForEnquiry(data.service, data.details).map((f) => [f.key, data.details[f.key] ?? '']),
    ),
  }))
  .superRefine((data, ctx) => {
    if (['general', 'consultancy'].includes(data.service) && data.message.length < 20)
      ctx.addIssue({
        code: 'custom',
        path: ['message'],
        message: 'Describe your requirements in at least 20 characters.',
      });
    const issue = (key: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: ['details', key], message });
    for (const f of fieldsForEnquiry(data.service, data.details))
      if (!f.optional && !data.details[f.key]) issue(f.key, 'This field is required.');
    if (
      data.service === 'air-freight' &&
      !/^(?:[1-9]\d{0,8}(?:\.\d{1,3})?|0\.\d{1,3})$/.test(data.details.weightKg ?? '')
    )
      issue('weightKg', 'Enter a positive weight in kg.');
    if (data.service === 'air-freight' && Number(data.details.weightKg) <= 0)
      issue('weightKg', 'Weight must be greater than zero.');
    if (data.service === 'air-charter') {
      if (
        !['passenger', 'private', 'emergency', 'humanitarian'].includes(
          data.details.charterType ?? '',
        )
      )
        issue('charterType', 'Choose a charter type.');
      if (
        ['passenger', 'private'].includes(data.details.charterType ?? '') &&
        !/^[1-9]\d{0,3}$/.test(data.details.passengers ?? '')
      )
        issue('passengers', 'Enter a positive whole number.');
    }
    for (const f of fieldsForEnquiry(data.service, data.details))
      if (f.type === 'date' && data.details[f.key]) {
        if (!z.iso.date().safeParse(data.details[f.key]).success)
          issue(f.key, 'Choose a valid date.');
        else if (data.details[f.key]! < new Date().toISOString().slice(0, 10))
          issue(f.key, 'Choose today or a future date.');
      }
    if (data.service === 'flight-support') {
      for (const key of ['arrivalTime', 'departureTime'])
        if (
          !z.iso
            .datetime({ local: true })
            .safeParse(
              (data.details[key] ?? '') + ((data.details[key] ?? '').length === 16 ? ':00' : ''),
            ).success
        )
          issue(key, 'Enter a valid local date and time.');
      try {
        new Intl.DateTimeFormat('en', { timeZone: data.details.timeZone }).format();
        if (!data.details.timeZone?.includes('/')) throw new Error();
      } catch {
        issue('timeZone', 'Use an IANA time zone such as Africa/Nairobi.');
      }
      if (data.details.departureTime! < data.details.arrivalTime!)
        issue('departureTime', 'Departure must be on or after arrival in the selected time zone.');
    }
  });
export type EnquiryInput = z.infer<typeof enquiryInputSchema>;
export const enquiryStatuses = [
  'new',
  'in_progress',
  'awaiting_customer',
  'qualified',
  'closed',
] as const;
