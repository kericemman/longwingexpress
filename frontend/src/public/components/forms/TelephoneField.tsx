import { XIcon } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import {
  getCountries,
  getCountryCallingCode,
  normalizeTelephone,
  parsePhoneNumberFromString,
  type CountryCode,
} from '@longwing/shared';
const countries = getCountries();
export function TelephoneField({ error, id: fieldId }: { error?: string; id?: string }) {
  const generatedId = useId();
  const id = fieldId ?? generatedId;
  const picker = useRef<HTMLDetailsElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const closePicker = (restoreFocus = false) => {
    if (picker.current) picker.current.open = false;
    setFilter('');
    if (restoreFocus) picker.current?.querySelector('summary')?.focus();
  };
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (picker.current?.open && !picker.current.contains(event.target as Node)) closePicker();
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);
  const [country, setCountry] = useState<CountryCode>('KE');
  const [number, setNumber] = useState('');
  const [filter, setFilter] = useState('');
  const [names, setNames] = useState<Record<string, string>>({});
  useEffect(() => {
    const display = new Intl.DisplayNames(['en'], { type: 'region' });
    setNames(Object.fromEntries(countries.map((code) => [code, display.of(code) ?? code])));
  }, []);
  const options = countries.filter(
    (code) =>
      code === country ||
      `${names[code] ?? code} ${code} +${getCountryCallingCode(code)}`
        .toLowerCase()
        .includes(filter.toLowerCase()),
  );
  return (
    <fieldset className="telephone-field">
      <legend className="field-label mb-2">Telephone (optional)</legend>
      <div className="telephone-controls">
        <details
          ref={picker}
          className="telephone-country"
          onToggle={(event) => {
            if (event.currentTarget.open) search.current?.focus();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              closePicker(true);
            }
          }}
        >
          <summary aria-label="Choose telephone country code">
            {country} +{getCountryCallingCode(country)}
          </summary>
          <div className="telephone-country-picker">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={`${id}-filter`} className="text-xs text-muted">
                Find country
              </label>
              <button
                type="button"
                className="country-picker-close"
                aria-label="Close country picker"
                onClick={() => closePicker(true)}
              >
                <XIcon size={18} aria-hidden="true" />
              </button>
            </div>
            <input
              ref={search}
              id={`${id}-filter`}
              className="form-control mt-2"
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Country or code"
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.preventDefault();
              }}
            />
            <label htmlFor={`${id}-country`} className="sr-only">
              Country calling code
            </label>
            <select
              id={`${id}-country`}
              className="form-control mt-3"
              size={6}
              value={country}
              onChange={(event) => {
                setCountry(event.target.value as CountryCode);
                closePicker(true);
              }}
            >
              {options.map((code) => (
                <option key={code} value={code}>
                  {names[code] ?? code} (+{getCountryCallingCode(code)})
                </option>
              ))}
            </select>
          </div>
        </details>
        <label htmlFor={`${id}-number`} className="sr-only">
          Telephone number
        </label>
        <input
          id={`${id}-number`}
          className="form-control min-w-0"
          type="tel"
          autoComplete="tel-national"
          placeholder="733 444 775"
          value={number}
          maxLength={40}
          onChange={(event) => {
            const value = event.target.value;
            setNumber(value);
            if (value.startsWith('+')) {
              const detected = parsePhoneNumberFromString(value)?.country;
              if (detected) setCountry(detected);
            }
          }}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      </div>
      <input type="hidden" name="phone" value={normalizeTelephone(number, country)} />
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-800">
          {error}
        </p>
      )}
    </fieldset>
  );
}
