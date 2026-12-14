import { useState } from 'react'
import { Clock, Plus, TrainFront } from 'lucide-react'
import { productById, stations } from '../data'
import type { Product } from '../types'
import { Reveal } from './Reveal'

type RouteProps = {
  onAdd: (product: Product) => void
}

export function RouteSection({ onAdd }: RouteProps) {
  const [activeIndex, setActiveIndex] = useState(4)
  const active = stations[activeIndex]
  const pick = productById(active.productId)
  const progress = (activeIndex / (stations.length - 1)) * 100

  return (
    <section className="section route-section" id="route">
      <div className="route-watermark" aria-hidden="true">
        0512
      </div>
      <div className="container">
        <div className="route-head">
          <Reveal>
            <p className="section-label section-label--light">
              <span>03</span>
              The route
            </p>
            <h2 className="section-title section-title--light">
              One kettle.
              <br />
              <em>Twenty-six stops.</em>
            </h2>
            <p className="route-lede">
              We ride the 05:40 Mumbai CSMT–Pune service. Tap a stop to see what&rsquo;s worth waking up for.
              (Everything. Wake up for everything.)
            </p>
          </Reveal>

          <Reveal delay={120}>
            <div className="departure-board">
              <div className="departure-board-top">
                <span>Departure</span>
                <span className="departure-live">
                  <span className="live-dot live-dot--amber" aria-hidden="true" />
                  Live
                </span>
              </div>
              <div className="departure-main">
                <span className="departure-time">05:40</span>
                <div>
                  <strong>Mumbai CSMT</strong>
                  <span className="departure-arrow">→ Pune Junction</span>
                </div>
              </div>
              <div className="departure-foot">
                <span>Train 0512</span>
                <span className="on-time">On time (mostly)</span>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="route-layout">
            <div className="route-board">
              <div className="route-board-top">
                <span>Tap a stop</span>
                <span>7 of 26 stations shown</span>
              </div>

              <div className="route-track">
                <div className="route-line" aria-hidden="true">
                  <span className="route-line-base" />
                  <span className="route-line-progress" style={{ width: `${progress}%` }} />
                  <span className="route-train" style={{ left: `${progress}%` }}>
                    <TrainFront size={15} strokeWidth={2.4} />
                  </span>
                </div>

                <div className="route-stops">
                  {stations.map((station, i) => (
                    <button
                      key={station.id}
                      className={`station ${i === activeIndex ? 'is-active' : ''}`}
                      onClick={() => setActiveIndex(i)}
                      aria-pressed={i === activeIndex}
                    >
                      <span className="station-time">{station.time}</span>
                      <span className="station-dot" aria-hidden="true" />
                      <span className="station-name">{station.name}</span>
                      <span className="station-platform">PF {station.platform}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="route-hint">The track is longer than the timetable — nineteen more stops hum quietly in between.</p>
            </div>

            <div className="route-detail" key={active.id}>
              <div className="route-detail-top">
                <span className="route-detail-kicker">Now approaching</span>
                <span className="route-pf">PF {active.platform}</span>
              </div>
              <h3 className="route-detail-name">{active.full}</h3>
              <div className="route-detail-meta">
                <span>
                  <Clock size={14} aria-hidden="true" />
                  {active.time}
                </span>
                <span>Stop {activeIndex + 1} of 7</span>
              </div>
              <p className="route-detail-note">{active.note}</p>

              {pick && (
                <div className="route-pick">
                  <div className="route-pick-info">
                    <span>Platform pick</span>
                    <strong>{active.pick}</strong>
                    <small>₹{pick.price} · made fresh at the halt</small>
                  </div>
                  <button className="route-pick-add" onClick={() => onAdd(pick)} aria-label={`Add ${pick.name} to your tray`}>
                    <Plus size={19} aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="route-detail-cut" aria-hidden="true">
                <span />
                <span className="route-detail-dash" />
                <span />
              </div>
              <p className="route-detail-foot">Next pantry round starts in a few minutes. Keep a window seat warm.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
