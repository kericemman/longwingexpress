import { useEffect, useState, type FormEvent } from 'react';

export function SubscribeForm({ compact = false }: { compact?: boolean }) {
  const [privacyVersion, setPrivacyVersion] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch('/api/v1/enquiries/options')
      .then((response) => response.json())
      .then((result) => setPrivacyVersion(result.privacyVersion ?? ''))
      .catch(() => setMessage('Subscriptions are temporarily unavailable.'));
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!privacyVersion || busy) return;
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
          privacyVersion,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'Unable to subscribe.');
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
        />
        <input
          className="form-control"
          name="email"
          type="email"
          placeholder="Email address"
          required
          maxLength={254}
        />
        <button className="button-primary" disabled={busy || !privacyVersion}>
          {busy ? 'Subscribing…' : 'Subscribe'}
        </button>
      </div>
      <label className="mailing-consent-row">
        <input type="checkbox" name="consent" required />
        <span>I agree to receive email updates and can unsubscribe at any time.</span>
      </label>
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
