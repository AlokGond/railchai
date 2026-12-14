import { Star } from 'lucide-react'
import { testimonials } from '../data'
import { Reveal } from './Reveal'

export function Testimonials() {
  return (
    <section className="section quotes-section" id="reviews">
      <div className="container">
        <div className="quotes-head">
          <Reveal>
            <p className="section-label">
              <span>06</span>
              Platform gossip
            </p>
            <h2 className="section-title">
              Travellers, with
              <br />
              <em>cups in hand.</em>
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <div className="rating-block">
              <div className="rating-stars" aria-label="Rated 4.9 out of 5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} size={18} fill="currentColor" strokeWidth={1.4} aria-hidden="true" />
                ))}
              </div>
              <p>
                <strong>4.9 / 5</strong> from 1,284 passengers
              </p>
              <span>Collected between Karjat and Lonavala, mostly before sunrise.</span>
            </div>
          </Reveal>
        </div>

        <div className="quotes-grid">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 110}>
              <figure className={`quote-card quote-card-${i + 1}`}>
                <div className="quote-card-top">
                  <div className="quote-stars" aria-label="5 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={13} fill="currentColor" strokeWidth={1} aria-hidden="true" />
                    ))}
                  </div>
                  <span className="quote-verified">Verified · onboard</span>
                </div>
                <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="quote-author">
                  <span className="quote-avatar" aria-hidden="true">
                    {t.initials}
                  </span>
                  <span className="quote-author-text">
                    <strong>{t.name}</strong>
                    <span>{t.meta}</span>
                  </span>
                  <span className="quote-stamp" aria-hidden="true">
                    C-42
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
