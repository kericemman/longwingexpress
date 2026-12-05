import type { PublicTestimonial } from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';

export function Testimonials({ items }: { items: PublicTestimonial[] }) {
  if (!items.length) return null;
  return (
    <section className="home-testimonials" aria-labelledby="testimonials-title">
      <div className="site-container">
        <div className="home-testimonials-heading">
          <div>
            <p className="eyebrow">CLIENT PERSPECTIVES</p>
            <Heading id="testimonials-title" className="mt-3">
              Trusted by teams moving cargo forward
            </Heading>
          </div>
          <p>First-hand accounts from clients who have approved their feedback for publication.</p>
        </div>
        <div className="home-testimonials-grid">
          {items.map((item) => (
            <article className="testimonial-card" key={item.slug}>
              <blockquote>“{item.testimonial}”</blockquote>
              <footer>
                {item.imageId ? (
                  <img src={`/api/v1/media/${item.imageId}`} alt="" loading="lazy" />
                ) : (
                  <span className="testimonial-initial" aria-hidden="true">
                    {item.name.charAt(0)}
                  </span>
                )}
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.title}</span>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
