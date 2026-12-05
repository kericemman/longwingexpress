import { Heading } from '../../shared/ui/Heading';

export function TestimonialTerms() {
  return (
    <article className="testimonial-terms-page site-container">
      <p className="eyebrow">CLIENT TESTIMONIALS</p>
      <Heading level={1} className="mt-3">
        How your testimonial will be used
      </Heading>
      <p className="testimonial-terms-lead">
        These terms explain how Long Wing Express handles the testimonial and details you submit
        through a private client link.
      </p>
      <section>
        <Heading level={2}>Review before publication</Heading>
        <p>
          Every submission is reviewed by the Long Wing Express team. Sending a testimonial does not
          guarantee that it will be published. The team may decline a submission that is unclear,
          unsuitable, or cannot be verified.
        </p>
      </section>
      <section>
        <Heading level={2}>What may be published</Heading>
        <p>
          If you select the publication approval checkbox, you authorize Long Wing Express to
          display the testimonial with your name and the title or company you provide on its website
          and company marketing channels. Your email address is collected for administration and
          will not appear publicly.
        </p>
      </section>
      <section>
        <Heading level={2}>Images and logos</Heading>
        <p>
          You may provide a personal image or company logo. By approving publication, you confirm
          that you are authorized to provide it for this purpose and permit Long Wing Express to
          display it with your testimonial. Do not upload an image or logo you do not have
          permission to share.
        </p>
      </section>
      <section>
        <Heading level={2}>Editing and presentation</Heading>
        <p>
          Long Wing Express may adjust formatting, spelling, or length for readability while
          preserving the meaning of your statement. Material changes to the meaning should be
          referred back to you before publication.
        </p>
      </section>
      <section>
        <Heading level={2}>Mailing-list choice</Heading>
        <p>
          Mailing-list consent is optional and separate from testimonial publication approval. If
          you opt in, your email may be used to send Long Wing Express news and updates. You can
          unsubscribe at any time using the instructions in those emails.
        </p>
      </section>
      <section>
        <Heading level={2}>Privacy and requests</Heading>
        <p>
          Your submitted contact details are handled under the{' '}
          <a href="/privacy-policy">Long Wing Express Privacy Policy</a>. To request a correction or
          removal of a published testimonial, contact{' '}
          <a href="mailto:cargo@longwingexpress.com">cargo@longwingexpress.com</a>. The team will
          review the request and respond.
        </p>
      </section>
      <a className="testimonial-terms-back" href="/">
        Return to Long Wing Express
      </a>
    </article>
  );
}
