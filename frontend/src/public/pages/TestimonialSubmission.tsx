import { useEffect, useState, type FormEvent } from 'react';
import { Heading } from '../../shared/ui/Heading';
import { ArrowUpRightIcon } from '@phosphor-icons/react';

export function TestimonialSubmission({ token }: { token: string }) {
  const [available, setAvailable] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => {
    fetch(`/api/v1/testimonial-submissions/${token}`)
      .then((response) => {
        if (!response.ok) throw new Error('This private link has expired or was already used.');
        setAvailable(true);
      })
      .catch((error) => {
        setAvailable(false);
        setMessage(error.message);
      });
  }, [token]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const data = new FormData(event.currentTarget);
    data.set('publicationApproved', data.has('publicationApproved') ? 'true' : 'false');
    data.set('mailingListConsent', data.has('mailingListConsent') ? 'true' : 'false');
    try {
      const response = await fetch(`/api/v1/testimonial-submissions/${token}`, {
        method: 'POST',
        body: data,
      });
      const result = await response.json();
      if (!response.ok) {
        const fields = result.error?.fields
          ?.map((field: { message: string }) => field.message)
          .join(' ');
        throw new Error(
          fields || result.error?.message || 'Your testimonial could not be submitted.',
        );
      }
      setSubmitted(true);
      setMessage('Thank you. Your testimonial was submitted to Long Wing Express for review.');
      event.currentTarget.reset();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Your testimonial could not be submitted.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="testimonial-submission-page">
      <div className="site-container testimonial-submission-layout">
        <div className="testimonial-submission-intro">
          <p className="eyebrow">PRIVATE CLIENT FORM</p>
          <Heading level={1} className="mt-3">
            Share your Long Wing experience
          </Heading>
          <p className="mt-5 text-muted">
            Your feedback helps prospective clients understand what it is like to work with Long
            Wing Express.
          </p>
          <p className="mt-5 text-sm text-muted">
            Submitting this form does not guarantee publication. The Long Wing team reviews every
            testimonial first.
          </p>
        </div>
        <div className="testimonial-form-card">
          {available === undefined ? (
            <p role="status">Checking your private link…</p>
          ) : !available || submitted ? (
            <div role="status" className="testimonial-form-result">
              <Heading level={2}>{submitted ? 'Testimonial received' : 'Link unavailable'}</Heading>
              <p className="mt-4 text-muted">{message}</p>
            </div>
          ) : (
            <form className="grid gap-5" onSubmit={submit}>
              <label className="field-label">
                Name
                <input
                  className="form-control"
                  name="name"
                  required
                  minLength={2}
                  maxLength={120}
                  placeholder="Your full name"
                />
              </label>
              <label className="field-label">
                Email
                <input
                  className="form-control"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  placeholder="you@company.com"
                />
              </label>
              <label className="field-label">
                Title or company
                <input
                  className="form-control"
                  name="title"
                  required
                  minLength={2}
                  maxLength={160}
                  placeholder="Operations Manager, Company Name"
                />
              </label>
              <label className="field-label">
                Image or company logo <span className="text-muted">(optional)</span>
                <input
                  className="form-control"
                  name="image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                />
              </label>
              <label className="field-label">
                Your testimonial
                <textarea
                  className="form-control"
                  name="testimonial"
                  rows={6}
                  required
                  minLength={20}
                  maxLength={1200}
                  placeholder="Tell us about the service, communication and outcome you experienced."
                />
              </label>
              <a
                className="testimonial-usage-terms-link"
                href="/testimonial-terms"
                target="_blank"
                rel="noreferrer"
              >
                <span>Read Terms of Testimonial</span>
                <ArrowUpRightIcon size={16} aria-hidden="true" />
              </a>
              <label className="consent-row">
                <input name="publicationApproved" type="checkbox" required />
                <span>
                  I approve Long Wing Express publishing my name, title, testimonial and uploaded
                  image or logo on its website and marketing channels.
                </span>
              </label>
              <label className="consent-row">
                <input name="mailingListConsent" type="checkbox" />
                <span>
                  Add me to the Long Wing Express mailing list. I can unsubscribe at any time.
                </span>
              </label>
              {message && (
                <p role="alert" className="text-sm text-red-800">
                  {message}
                </p>
              )}
              <button className="button-primary" disabled={busy}>
                {busy ? 'Submitting…' : 'Submit testimonial'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
