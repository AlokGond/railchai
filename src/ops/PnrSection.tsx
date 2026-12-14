import { useState, type FormEvent } from 'react'
import { ArrowRight, MapPin, ShieldCheck, Ticket, TrainFront, Users } from 'lucide-react'
import { BrandMark } from '../components/BrandMark'
import { Reveal } from '../components/Reveal'
import { backendEnabled } from '../ops/backend'
import { demoPnrList, statusMeta } from '../ops/data'
import { timeAgo } from '../ops/format'
import type { Order } from '../ops/types'

type PnrSectionProps = {
  onStart: (pnr: string) => void
  onTrack: (id: string) => void
  onOpenOps: () => void
  activeOrder?: Order | null
}

export function PnrSection({ onStart, onTrack, onOpenOps, activeOrder }: PnrSectionProps) {
  const [pnr, setPnr] = useState('')
  const [error, setError] = useState('')
  const activeCount = activeOrder?.items.reduce((sum, item) => sum + item.qty, 0) ?? 0

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const clean = pnr.replace(/\D/g, '')
    if (clean.length !== 10) {
      setError('A PNR has 10 digits. Enter your ticket number, or tap a demo PNR below.')
      return
    }
    setError('')
    onStart(clean)
  }

  const handleSample = (value: string) => {
    setPnr(value)
    setError('')
  }

  return (
    <section className="section pnr-section" id="pnr">
      <div className="container pnr-layout">
        <div className="pnr-copy">
          <Reveal>
            <p className="section-label">
              <span>02</span>
              PNR desk · live
            </p>
            <h2 className="section-title">
              Chai to your seat,
              <br />
              <em>station by station.</em>
            </h2>
          </Reveal>

          <Reveal delay={80}>
            <p className="section-lede pnr-lede">
              Enter your PNR and we&rsquo;ll read the train, seat and upcoming stops from the live railway
              data. Invalid or flushed tickets fall back to our fictional manifest, so you can still
              choose a pantry run or a platform stall.
            </p>
          </Reveal>

          <Reveal delay={140}>
            <ol className="pnr-step-list">
              <li>
                <span className="pnr-step-no">01</span>
                <div>
                  <strong>Enter your PNR</strong>
                  <p>We pull your seat, coach and today&rsquo;s stops.</p>
                </div>
              </li>
              <li>
                <span className="pnr-step-no">02</span>
                <div>
                  <strong>Pick the handover</strong>
                  <p>Pantry car on the move, or a platform stall at the halt.</p>
                </div>
              </li>
              <li>
                <span className="pnr-step-no">03</span>
                <div>
                  <strong>Track it to the berth</strong>
                  <p>The vendor brews, a runner walks it over, you sip.</p>
                </div>
              </li>
            </ol>
          </Reveal>

          {activeOrder && (
            <Reveal delay={190}>
              <button className="pnr-active" onClick={() => onTrack(activeOrder.id)}>
                <span className="pnr-active-dot" aria-hidden="true" />
                <span className="pnr-active-copy">
                  <small>
                    Your order · {activeOrder.id} · {timeAgo(activeOrder.createdAt)}
                  </small>
                  <strong>
                    {statusMeta[activeOrder.status].label} · {activeCount} {activeCount === 1 ? 'item' : 'items'}
                  </strong>
                </span>
                <span className="pnr-active-link">
                  Track
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </button>
            </Reveal>
          )}

          <Reveal delay={230}>
            <button className="pnr-staff-link" onClick={onOpenOps}>
              <ShieldCheck size={16} aria-hidden="true" />
              Pantry, stall or runner? Open the crew console
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </Reveal>
        </div>

        <Reveal delay={160} className="pnr-ticket-wrap">
          <div className="pnr-ticket">
            <div className="pnr-ticket-head">
              <BrandMark className="pnr-ticket-mark" />
              <div className="pnr-ticket-brand">
                <strong>RailChai</strong>
                <span>Live PNR + demo route</span>
              </div>
              <span className="pnr-ticket-stamp">PNR</span>
            </div>

            <div className="pnr-ticket-body">
              <p className="pnr-ticket-kicker">Onboard order desk · live PNR</p>
              <h3>Find your journey</h3>
              <p className="pnr-ticket-lede">
                The 10-digit number printed on your ticket. We&rsquo;ll do the rest before the next tunnel.
              </p>

              <form className="pnr-form" onSubmit={handleSubmit}>
                <label className="sr-only" htmlFor="pnr-input">
                  PNR number
                </label>
                <div className={`pnr-input-wrap ${error ? 'is-error' : ''}`}>
                  <Ticket size={18} aria-hidden="true" />
                  <input
                    id="pnr-input"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={10}
                    placeholder="e.g. 4837261950"
                    value={pnr}
                    onChange={(event) => {
                      setPnr(event.target.value.replace(/\D/g, '').slice(0, 10))
                      if (error) setError('')
                    }}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? 'pnr-error' : undefined}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-wide">
                  Find my seat
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>

              {error && (
                <p className="pnr-error" id="pnr-error" role="alert">
                  {error}
                </p>
              )}

              <div className="pnr-samples">
                <span>Demo PNRs</span>
                <div>
                  {demoPnrList.slice(0, 3).map((sample) => (
                    <button key={sample.pnr} type="button" onClick={() => handleSample(sample.pnr)}>
                      {sample.pnr}
                    </button>
                  ))}
                </div>
                <p>Tap one, then “Find my seat”. Fictional passengers, real chai.</p>
              </div>
            </div>

            <div className="pnr-ticket-perf" aria-hidden="true" />

            <div className="pnr-ticket-facts">
              <div>
                <TrainFront size={16} aria-hidden="true" />
                <span>Live lookup</span>
                <strong>ConfirmTkt</strong>
              </div>
              <div>
                <MapPin size={16} aria-hidden="true" />
                <span>Handover</span>
                <strong>Live route stops</strong>
              </div>
              <div>
                <Users size={16} aria-hidden="true" />
                <span>On shift</span>
                <strong>1 pantry · 4 runners</strong>
              </div>
            </div>

            <p className="pnr-fine">
              {backendEnabled
                ? 'Live PNR data via ConfirmTkt. Orders sync through Supabase in real time. Demo PNRs are fictional.'
                : 'Live PNR data via ConfirmTkt. Demo PNRs are fictional. The till, orders and crew console stay in this browser.'}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
