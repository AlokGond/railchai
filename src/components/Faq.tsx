import { useState } from 'react'
import { ArrowRight, Plus } from 'lucide-react'
import { faqs } from '../data'
import { Reveal } from './Reveal'

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className="section faq-section" id="questions">
      <div className="container">
        <div className="faq-grid">
          <Reveal className="faq-intro">
            <p className="section-label">
              <span>07</span>
              Questions from the pantry
            </p>
            <h2 className="section-title">
              Before you
              <br />
              <em>ask the chaiwala.</em>
            </h2>
            <p className="section-lede">
              Everything you wanted to know about seat service, sugar ratios and whether the train will
              actually wait for your third cup.
            </p>

            <div className="faq-note">
              <span className="faq-note-kicker">Still curious?</span>
              <p>Ask the pantry car. We answer between boils.</p>
              <a href="#menu" className="faq-note-link">
                Browse the menu
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={120} className="faq-list">
            {faqs.map((faq, i) => {
              const isOpen = open === i
              return (
                <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={faq.q}>
                  <h3>
                    <button
                      className="faq-question"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${i}`}
                      id={`faq-question-${i}`}
                    >
                      <span>{faq.q}</span>
                      <span className="faq-icon" aria-hidden="true">
                        <Plus size={18} />
                      </span>
                    </button>
                  </h3>
                  <div
                    className="faq-answer"
                    id={`faq-answer-${i}`}
                    role="region"
                    aria-labelledby={`faq-question-${i}`}
                  >
                    <div className="faq-answer-inner">
                      <p>{faq.a}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
