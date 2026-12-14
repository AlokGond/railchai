import { useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, Send } from 'lucide-react'
import { BrandMark } from './BrandMark'
import { Reveal } from './Reveal'

type FooterProps = {
  onPnr: () => void
  onOps: () => void
}

export function Footer({ onPnr, onOps }: FooterProps) {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer-board">
          <div className="footer-board-cell">
            <span>Next departure</span>
            <strong>05:40</strong>
          </div>
          <div className="footer-board-route">
            <span>Mumbai CSMT</span>
            <span className="footer-board-arrow" aria-hidden="true">
              →→
            </span>
            <span>Pune Junction</span>
          </div>
          <div className="footer-board-cell">
            <span>Platform</span>
            <strong>18</strong>
          </div>
          <div className="footer-board-status">
            <span className="live-dot live-dot--amber" aria-hidden="true" />
            Chai · brewing
          </div>
        </div>

        <div className="footer-cta">
          <Reveal>
            <p className="footer-kicker">Last orders</p>
            <h2 className="footer-title">
              See you on
              <br />
              <em>the platform.</em>
            </h2>
            <p className="footer-cta-copy">
              The chai is hot, the window seat is yours, and the kettle is pretending it isn&rsquo;t tired.
            </p>
            <button className="btn btn-mustard" onClick={onPnr}>
              Order with your PNR
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </Reveal>
          <div className="footer-cta-hindi" aria-hidden="true">
            चाय
          </div>
          <div className="footer-seal" aria-hidden="true">
            <span>Garam</span>
            <strong>चाय</strong>
            <span>Since 1952</span>
          </div>
        </div>

        <div className="footer-main">
          <div className="footer-brand">
            <a href="#top" className="footer-brand-link" aria-label="RailChai — back to top">
              <BrandMark className="footer-brand-mark" />
              <span>
                <strong>RailChai</strong>
                <small>Est. 1952 · Bombay</small>
              </span>
            </a>
            <p>
              A small pantry service with a long memory. Cutting chai, platform snacks and window-seat
              delivery on the 05:40 to Pune.
            </p>
            <div className="footer-socials">
              <a href="#top" aria-label="RailChai on Instagram">
                Instagram <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href="#top" aria-label="RailChai on X">
                X / Twitter <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h3>Explore</h3>
            <a href="#pnr">PNR desk</a>
            <a href="#menu">The menu</a>
            <a href="#route">The route</a>
            <a href="#story">Our story</a>
            <a href="#postcards">Postcards</a>
            <a href="#questions">Questions</a>
          </div>

          <div className="footer-col">
            <h3>The pantry</h3>
            <p>Coach C, Bay 4</p>
            <p>0512 · CSMT → Pune</p>
            <p>05:40 – 23:00, daily</p>
            <p className="footer-col-muted">Cash · UPI · A warm smile</p>
            <button className="footer-ops-link" onClick={onOps}>
              Crew &amp; vendor console
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="footer-newsletter">
            <h3>The Kettle Letter</h3>
            <p>One letter a week. New brews, route notes, and one terrible train pun.</p>
            {subscribed ? (
              <div className="newsletter-success" role="status">
                <span className="newsletter-check" aria-hidden="true">
                  ✓
                </span>
                You&rsquo;re on the list. First cup&rsquo;s on us.
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="you@platform.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" aria-label="Subscribe to the Kettle Letter">
                  <Send size={16} aria-hidden="true" />
                </button>
              </form>
            )}
            <p className="newsletter-fine">No spam. Only occasional steam.</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 RailChai. All cups reserved.</p>
          <p className="footer-disclaimer">
            A fictional pantry service and a love letter to Indian Railways. Not affiliated with Indian
            Railways or IRCTC.
          </p>
          <p className="footer-made">Made with chai & questionable train puns.</p>
        </div>
      </div>
    </footer>
  )
}
