import { useEffect, useState, type FormEvent } from 'react';
import type { EnquiryOptions } from '../../content/pages';

export function SubscribeForm({
  compact = false,
  enquiryOptions,
}: {
  compact?: boolean;
  enquiryOptions?: EnquiryOptions;
}) {
  const [options, setOptions] = useState<EnquiryOptions | undefined>(enquiryOptions);
  const [loading, setLoading] = useState(!enquiryOptions);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  useEffect(() => {
    if (enquiryOptions) return;
    let active = true;
    fetch('/api/v1/enquiries/options')
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const result = (await response.json()) as EnquiryOptions;
        if (typeof result.privacyVersion !== 'string' || typeof result.available !== 'boolean')
          throw new Error();
        return result;
      })
      .then((result) => {
        if (active) setOptions(result);
      })
      .catch(() => {
        if (active) setMessage('Subscriptions are temporarily unavailable. Please contact us.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [enquiryOptions]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!options?.available || busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      const response = await fetch('/api/v1/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(data.get('name') ?? ''),
          email: String(data.get('email') ?? ''),
          consent: data.get('consent') === 'on',
          sourcePath: location.pathname,
          privacyVersion: options.privacyVersion,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'Unable to subscribe.');
      if (result.subscribed !== true) throw new Error('The subscription was not confirmed.');
      form.reset();
      setMessage('You are subscribed. Please check your inbox for confirmation.');
    } catch (caught) {
      setError(true);
      setMessage(caught instanceof Error ? caught.message : 'Unable to subscribe.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className={`subscribe-form${compact ? ' is-compact' : ''}`} onSubmit={submit}>
      <div>
        <p className="font-semibold">Long Wing updates</p>
        <p className="mt-1 text-sm text-muted">Receive selected aviation and cargo insights.</p>
      </div>
      <div className="subscribe-fields">
        <input
          className="form-control"
          name="name"
          placeholder="Your name (optional)"
          maxLength={100}
          autoComplete="name"
          disabled={!options?.available}
        />
        <input
          className="form-control"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Email address"
          required
          maxLength={254}
          disabled={!options?.available}
        />
        <button className="button-primary min-h-11" disabled={busy || !options?.available}>
          {busy ? 'Subscribing…' : 'Subscribe'}
        </button>
      </div>
      <label className="mailing-consent-row">
        <input type="checkbox" name="consent" required disabled={!options?.available} />
        <span>I agree to receive email updates and can unsubscribe at any time.</span>
      </label>
      {!loading && !options?.available && (
        <p role="status" className="text-sm text-muted">
          Online subscriptions are temporarily unavailable. Please contact info@longwingexpress.com.
        </p>
      )}
      {message && (
        <p
          role={error ? 'alert' : 'status'}
          className={error ? 'text-sm text-red-800' : 'text-sm text-brand'}
        >
          {message}
        </p>
      )}
    </form>
  );
}
