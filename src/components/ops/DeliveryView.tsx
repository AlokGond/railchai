import { useState, type FormEvent } from 'react'
import {
  BadgeCheck,
  Bike,
  Check,
  CupSoda,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  ShieldCheck,
  TrainFront,
} from 'lucide-react'
import { journeyBerth, journeySeat, partners } from '../../ops/data'
import { maskPhone, money, timeAgo } from '../../ops/format'
import { acceptAsPartner, completeDelivery } from '../../ops/store'
import type { Order } from '../../ops/types'
import { EmptyState, Kpi, ModeTag, OrderItems } from './OpsBits'

type DeliveryViewProps = {
  orders: Order[]
  partnerId: string
  onPartner: (id: string) => void
}

type DeliveryTab = 'available' | 'run' | 'done'

export function DeliveryView({ orders, partnerId, onPartner }: DeliveryViewProps) {
  const partner = partners.find((entry) => entry.id === partnerId) ?? partners[0]
  const [tab, setTab] = useState<DeliveryTab>('available')
  const [otpValues, setOtpValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  const available = orders.filter((order) => order.status === 'ready')
  const myRun = orders.filter((order) => order.status === 'picked_up' && order.partnerId === partner.id)
  const done = orders.filter((order) => order.status === 'delivered' && order.partnerId === partner.id)
  const cupsToday = done.reduce((sum, order) => sum + order.items.reduce((count, item) => count + item.qty, 0), 0)
  const cashToday = done.reduce((sum, order) => sum + order.total, 0)

  const pickUp = (order: Order) => {
    const updated = acceptAsPartner(order.id, partner)
    if (updated) {
      setTab('run')
      setErrors((previous) => ({ ...previous, [order.id]: '' }))
    }
  }

  const submitOtp = (event: FormEvent<HTMLFormElement>, order: Order) => {
    event.preventDefault()
    const result = completeDelivery(order.id, partner.id, otpValues[order.id] ?? '')
    if (!result.ok) {
      setErrors((previous) => ({ ...previous, [order.id]: result.reason ?? 'Could not complete this run.' }))
      return
    }
    setErrors((previous) => ({ ...previous, [order.id]: '' }))
    setOtpValues((previous) => ({ ...previous, [order.id]: '' }))
  }

  return (
    <div className="ops-view">
      <div className="ops-view-head">
        <div className="ops-view-title">
          <p className="ops-kicker">Delivery board · runner shift</p>
          <h1>Runs to the berth.</h1>
          <p>
            Pick up a packed tray from the pantry or a platform stall, walk it to the seat, and close the
            order with the passenger&rsquo;s handover code.
          </p>
        </div>

        <div className="ops-shift-card">
          <span className="ops-avatar ops-avatar--lg">{partner.initials}</span>
          <div>
            <strong>
              <span className="ops-online-dot" aria-hidden="true" />
              On shift · {partner.zone}
            </strong>
            <span>{maskPhone(partner.phone)} · demo runner</span>
          </div>
          <label className="ops-shift-select">
            <Bike size={14} aria-hidden="true" />
            <span className="sr-only">Switch delivery partner</span>
            <select value={partner.id} onChange={(event) => onPartner(event.target.value)}>
              {partners.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} · {entry.zone}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="ops-kpi-row">
        <Kpi label="Ready for pickup" value={available.length} note="All vendors" accent={available.length > 0} />
        <Kpi label="On your run" value={myRun.length} note="OTP needed to close" />
        <Kpi label="Completed today" value={done.length} note={`${cupsToday} cups moved`} />
        <Kpi label="Collected today" value={money(cashToday)} note="Cash + UPI · demo till" />
      </div>

      <div className="ops-tabs" role="tablist" aria-label="Delivery queues">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'available'}
          className={`ops-tab ${tab === 'available' ? 'is-active' : ''}`}
          onClick={() => setTab('available')}
        >
          <PackageCheck size={15} aria-hidden="true" />
          Ready for pickup
          <em>{available.length}</em>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'run'}
          className={`ops-tab ${tab === 'run' ? 'is-active' : ''}`}
          onClick={() => setTab('run')}
        >
          <Navigation size={15} aria-hidden="true" />
          My run
          <em>{myRun.length}</em>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'done'}
          className={`ops-tab ${tab === 'done' ? 'is-active' : ''}`}
          onClick={() => setTab('done')}
        >
          <BadgeCheck size={15} aria-hidden="true" />
          Completed
          <em>{done.length}</em>
        </button>
      </div>

      {tab === 'available' && (
        <div className="ops-run-grid">
          {available.length === 0 ? (
            <div className="ops-panel ops-panel--empty">
              <EmptyState
                icon={<CupSoda size={26} />}
                title="No trays waiting"
                copy="Packed orders appear here the moment a vendor marks them ready."
              />
            </div>
          ) : (
            available.map((order) => (
              <article className="ops-run-card" key={order.id}>
                <div className="ops-order-top">
                  <span className="ops-order-id">{order.id}</span>
                  <span className="ops-order-age">packed {timeAgo(order.updatedAt)}</span>
                </div>
                <ModeTag order={order} />
                <RunRoute order={order} />
                <OrderItems order={order} />
                {order.note && <p className="ops-order-note">“{order.note}”</p>}
                <div className="ops-run-foot">
                  <span className="ops-order-total">
                    <small>
                      {order.payment === 'upi' ? 'UPI' : 'Cash'} to collect · {order.journey.passenger}
                    </small>
                    <strong>{money(order.total)}</strong>
                  </span>
                  <button className="ops-btn ops-btn--primary" onClick={() => pickUp(order)}>
                    Pick up run
                    <Navigation size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {tab === 'run' && (
        <div className="ops-run-grid">
          {myRun.length === 0 ? (
            <div className="ops-panel ops-panel--empty">
              <EmptyState
                icon={<Bike size={26} />}
                title="No active run"
                copy="Pick up a ready tray and it will show up here with the handover form."
              />
            </div>
          ) : (
            myRun.map((order) => (
              <article className="ops-run-card ops-run-card--active" key={order.id}>
                <div className="ops-order-top">
                  <span className="ops-order-id">{order.id}</span>
                  <span className="ops-order-age">picked up {timeAgo(order.updatedAt)}</span>
                </div>
                <ModeTag order={order} />
                <RunRoute order={order} />
                <div className="ops-run-contact">
                  <span>
                    <Phone size={13} aria-hidden="true" />
                    {order.journey.passenger} · {maskPhone(order.journey.phone)}
                  </span>
                  <span>
                    PNR <strong>{order.pnr}</strong>
                  </span>
                </div>
                <form className="ops-otp-form" onSubmit={(event) => submitOtp(event, order)}>
                  <label>
                    <span>Passenger&rsquo;s 4-digit handover code</span>
                    <input
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      value={otpValues[order.id] ?? ''}
                      onChange={(event) => {
                        const value = event.target.value.replace(/\D/g, '').slice(0, 4)
                        setOtpValues((previous) => ({ ...previous, [order.id]: value }))
                        if (errors[order.id]) setErrors((previous) => ({ ...previous, [order.id]: '' }))
                      }}
                      aria-label={`Handover code for ${order.id}`}
                    />
                  </label>
                  <button type="submit" className="ops-btn ops-btn--primary">
                    Complete delivery
                    <Check size={14} aria-hidden="true" />
                  </button>
                </form>
                {errors[order.id] && <p className="ops-form-error">{errors[order.id]}</p>}
                <p className="ops-demo-code">
                  <ShieldCheck size={13} aria-hidden="true" />
                  Demo handover code: <strong>{order.otp}</strong>
                </p>
                <div className="ops-run-collect">
                  <span>{order.payment === 'upi' ? 'UPI on delivery' : 'Collect cash'}</span>
                  <strong>{money(order.total)}</strong>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {tab === 'done' && (
        <section className="ops-panel">
          <div className="ops-panel-head">
            <div>
              <span className="ops-panel-kicker">Your shift</span>
              <h2>Completed runs</h2>
            </div>
            <span className="ops-panel-side">
              {done.length} runs · {cupsToday} cups
            </span>
          </div>
          {done.length === 0 ? (
            <EmptyState
              icon={<PackageCheck size={24} />}
              title="No completed runs yet"
              copy="Verify the passenger's code and the run will be filed here."
            />
          ) : (
            <div className="ops-done-list">
              {done.map((order) => (
                <div className="ops-done-row" key={order.id}>
                  <span className="ops-done-check">
                    <Check size={13} aria-hidden="true" />
                  </span>
                  <span className="ops-done-main">
                    <strong>{order.id}</strong>
                    <small>
                      {order.journey.passenger} · {journeySeat(order.journey)}
                    </small>
                  </span>
                  <span className="ops-done-where">
                    {order.mode === 'train' ? <TrainFront size={13} /> : <MapPin size={13} />}
                    {order.mode === 'train' ? 'Aisle delivery' : order.stationName}
                  </span>
                  <span className="ops-done-time">{timeAgo(order.updatedAt)}</span>
                  <strong>{money(order.total)}</strong>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function RunRoute({ order }: { order: Order }) {
  return (
    <div className="ops-run-route">
      <div className="ops-run-stop">
        <span className="ops-run-node">
          <span className="ops-run-pin" aria-hidden="true" />
        </span>
        <div>
          <small>Pickup</small>
          <strong>{order.vendorName}</strong>
          <span>
            {order.mode === 'train'
              ? `${order.journey.coach ? `${order.journey.coach} · ` : ''}pantry car`
              : `${order.stationFull ?? order.stationName} · PF ${order.platform}`}
          </span>
        </div>
      </div>
      <span className="ops-run-line" aria-hidden="true" />
      <div className="ops-run-stop">
        <span className="ops-run-node is-drop">
          <span className="ops-run-pin" aria-hidden="true" />
        </span>
        <div>
          <small>Drop</small>
          <strong>
            {order.journey.seatPending
              ? order.journey.seatStatus ?? 'Seat pending'
              : `${order.journey.coach} · berth ${journeyBerth(order.journey)}`}
          </strong>
          <span>
            {order.mode === 'train' ? 'Aisle delivery' : `Door handover at ${order.stationTime}`} · PNR {order.pnr}
          </span>
        </div>
      </div>
    </div>
  )
}
