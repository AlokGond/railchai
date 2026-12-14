import { ArrowDown, ArrowRight, ShoppingBag } from 'lucide-react'
import { TrainWindow } from './TrainWindow'
import { Reveal } from './Reveal'
import { LiveRound } from './LiveRound'

type HeroProps = {
  onOrder: () => void
  onStory: () => void
}

export function Hero({ onOrder, onStory }: HeroProps) {
  return (
    <section className="hero" id="top">
      <div className="hero-route-line" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path
            d="M-20 84 C220 16 380 112 620 66 C860 20 1040 104 1460 34"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="3 10"
          />
        </svg>
      </div>

      <div className="container hero-grid">
        <div className="hero-copy">
          <Reveal>
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              The 05:40 · Mumbai CSMT → Pune
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="hero-title">
              Chai, chai,
              <span className="hero-title-em">
                garam chai!
                <svg className="title-scribble" viewBox="0 0 420 22" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M4 15 C 82 5, 152 19, 238 11 C 302 5, 352 15, 416 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="hero-lede">
              Cutting chai for the 05:40, delivered to your berth before the Sahyadris wake up.
              Brewed strong, poured hot, and served with a side of platform gossip.
            </p>
          </Reveal>

          <Reveal delay={230}>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={onOrder}>
                <ShoppingBag size={18} aria-hidden="true" />
                Order to your seat
              </button>
              <button className="btn btn-ghost" onClick={onStory}>
                Meet the kettle
                <ArrowDown size={17} aria-hidden="true" />
              </button>
            </div>
          </Reveal>

          <Reveal delay={300}>
            <div className="hero-meta">
              <div className="hero-stat">
                <span className="hero-stat-value">74</span>
                <span className="hero-stat-label">Years on the line</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-value">26</span>
                <span className="hero-stat-label">Stations served</span>
              </div>
              <div className="hero-stat">
                <span className="hero-stat-value">₹15</span>
                <span className="hero-stat-label">A proper cutting</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={360}>
            <div className="hero-live-row">
              <LiveRound />
              <span className="hero-live-note">
                <ArrowRight size={14} aria-hidden="true" />
                Enter your PNR — pantry car or platform stall.
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={180} className="hero-visual-reveal">
          <TrainWindow />
        </Reveal>
      </div>
    </section>
  )
}
