import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bike,
  Check,
  ChefHat,
  Clock,
  CupSoda,
  IndianRupee,
  LoaderCircle,
  MapPin,
  Minus,
  Phone,
  Plus,
  ReceiptText,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  TrainFront,
  X,
} from 'lucide-react'
import { products } from '../data'
import type { Category, Product } from '../types'
import { BrandMark } from './BrandMark'
import {
  demoPnrList,
  findDemoJourney,
  journeyBerth,
  journeyCoach,
  journeySeat,
  journeySourceLabel,
  journeyStops,
  lookupJourney,
  orderFlow,
  pantryVendor,
  stationStops,
  pantryName,
  statusMeta,
  vendorForStop,
} from '../ops/data'
import { clockTime, maskPhone, money, timeAgo } from '../ops/format'
import { LivePnrError, lookupLiveJourney } from '../ops/livePnr'
import { placeOrder, rememberMyOrder, useOrders } from '../ops/store'
import type {
  DeliveryMode,
  Journey,
  Order,
  OpsRole,
  PaymentMethod,
  StationStop,
  Vendor,
} from '../ops/types'

type FlowStep = 'pnr' | 'delivery' | 'menu' | 'checkout' | 'placed'

const flowSteps: { id: FlowStep; label: string }[] = [
  { id: 'pnr', label: 'PNR' },
  { id: 'delivery', label: 'Handover' },
  { id: 'menu', label: 'Tray' },
  { id: 'checkout', label: 'Review' },
  { id: 'placed', label: 'Track' },
]

type TrayItem = { product: Product; qty: number }

type PnrFlowProps = {
  initialPnr?: string
  trackOrderId?: string | null
  onClose: () => void
  onPlaced: (order: Order) => void
  onOpenOps: (focus: { role: OpsRole; vendorId?: string }) => void
}

export function PnrFlow({ initialPnr, trackOrderId, onClose, onPlaced, onOpenOps }: PnrFlowProps) {
  const initialDemo = initialPnr ? findDemoJourney(initialPnr) : null
  const needsLiveLookup = Boolean(initialPnr && !initialDemo)
  const [autoLookup, setAutoLookup] = useState(needsLiveLookup)
  const [step, setStep] = useState<FlowStep>(() => (trackOrderId ? 'placed' : initialDemo ? 'delivery' : 'pnr'))
  const [journey, setJourney] = useState<Journey | null>(initialDemo)
  const [placedId, setPlacedId] = useState<string | null>(trackOrderId ?? null)
  const [mode, setMode] = useState<DeliveryMode>('train')
  const [stationId, setStationId] = useState(initialDemo?.stops?.[0]?.id ?? stationStops[0].id)
  const [tray, setTray] = useState<Record<string, number>>({})
  const [note, setNote] = useState('')
  const [name, setName] = useState(initialDemo?.passenger ?? '')
  const [phone, setPhone] = useState(initialDemo?.phone ?? '')
  const [payment, setPayment] = useState<PaymentMethod>('upi')
  const scrollRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const orders = useOrders()
  const placedOrder = placedId ? orders.find((order) => order.id === placedId) ?? null : null
  const displayJourney = journey ?? placedOrder?.journey ?? null

  const stops = journey ? journeyStops(journey) : stationStops
  const station = stops.find((stop) => stop.id === stationId) ?? stops[0] ?? stationStops[0]
  const vendor = mode === 'train' ? pantryVendor : vendorForStop(station)
  const trayItems: TrayItem[] = products
    .filter((product) => (tray[product.id] ?? 0) > 0)
    .map((product) => ({ product, qty: tray[product.id] }))
  const trayCount = trayItems.reduce((sum, item) => sum + item.qty, 0)
  const trayTotal = trayItems.reduce((sum, item) => sum + item.product.price * item.qty, 0)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [step])

  const addProduct = (id: string) => {
    setTray((previous) => {
      const next = Math.min((previous[id] ?? 0) + 1, 12)
      return { ...previous, [id]: next }
    })
  }

  const removeProduct = (id: string) => {
    setTray((previous) => {
      const next = (previous[id] ?? 0) - 1
      if (next <= 0) {
        const copy = { ...previous }
        delete copy[id]
        return copy
      }
      return { ...previous, [id]: next }
    })
  }

  const handleFound = (found: Journey) => {
    setAutoLookup(false)
    setJourney(found)
    setName(found.passenger)
    setPhone(found.phone)
    setStationId(found.stops?.[0]?.id ?? stationStops[0].id)
    setStep('delivery')
  }

  const handlePlace = (details: { name: string; phone: string; note: string; payment: PaymentMethod }) => {
    if (!journey || trayItems.length === 0) return
    const order = placeOrder({
      journey,
      mode,
      station: mode === 'station' ? station : undefined,
      vendor,
      items: trayItems.map(({ product, qty }) => ({
        productId: product.id,
        name: product.name,
        hindi: product.hindi,
        price: product.price,
        qty,
      })),
      note: details.note,
      payment: details.payment,
      name: details.name,
      phone: details.phone,
    })
    rememberMyOrder(order.id)
    onPlaced(order)
    setPlacedId(order.id)
    setTray({})
    setStep('placed')
  }

  const orderMore = () => {
    setTray({})
    setNote('')
    setStep('menu')
  }

  const activeStepIndex = flowSteps.findIndex((entry) => entry.id === step)

  return (
    <div className="pnr-flow" role="dialog" aria-modal="true" aria-label="RailChai PNR order desk">
      <header className="pnr-flow-head">
        <div className="container pnr-flow-head-inner">
          <div className="pnr-flow-brand">
            <BrandMark className="pnr-flow-mark" />
            <div>
              <strong>RailChai</strong>
              <span>
                PNR desk ·{' '}
                {displayJourney ? `${displayJourney.trainNo} ${displayJourney.trainName}` : 'live PNR + demo'}
              </span>
            </div>
          </div>

          <ol className="pnr-progress" aria-label="Order progress">
            {flowSteps.map((entry, index) => {
              const done = index < activeStepIndex
              const active = index === activeStepIndex
              return (
                <li key={entry.id} className={`${done ? 'is-done' : ''} ${active ? 'is-active' : ''}`}>
                  <span className="pnr-progress-dot">{done ? <Check size={12} aria-hidden="true" /> : index + 1}</span>
                  <em>{entry.label}</em>
                </li>
              )
            })}
          </ol>

          <button ref={closeRef} className="pnr-flow-close" onClick={onClose} aria-label="Close PNR desk">
            <X size={21} />
          </button>
        </div>
      </header>

      <div className="pnr-flow-scroll" ref={scrollRef}>
        <div className={`container pnr-flow-body pnr-flow-body--${step}`}>
          {step === 'pnr' && (
            <LookupStep
              initialPnr={initialPnr}
              autoLookup={autoLookup}
              onFound={handleFound}
            />
          )}

          {step === 'delivery' && journey && (
            <DeliveryStep
              journey={journey}
              stops={stops}
              mode={mode}
              stationId={stationId}
              onMode={setMode}
              onStation={setStationId}
              onBack={() => setStep('pnr')}
              onContinue={() => setStep('menu')}
            />
          )}

          {step === 'menu' && journey && (
            <MenuStep
              journey={journey}
              mode={mode}
              station={mode === 'station' ? station : undefined}
              vendor={vendor}
              tray={tray}
              onAdd={addProduct}
              onRemove={removeProduct}
              onBack={() => setStep('delivery')}
              onContinue={() => setStep('checkout')}
            />
          )}

          {step === 'checkout' && journey && (
            <CheckoutStep
              journey={journey}
              mode={mode}
              station={mode === 'station' ? station : undefined}
              vendor={vendor}
              trayItems={trayItems}
              note={note}
              name={name}
              phone={phone}
              payment={payment}
              onNote={setNote}
              onName={setName}
              onPhone={setPhone}
              onPayment={setPayment}
              onBack={() => setStep('menu')}
              onPlace={handlePlace}
            />
          )}

          {step === 'placed' && placedOrder && (
            <TrackStep order={placedOrder} onMore={orderMore} onOpenOps={onOpenOps} />
          )}

          {step === 'placed' && !placedOrder && (
            <div className="pnr-missing">
              <CupSoda size={38} aria-hidden="true" />
              <h2>That order is not on the manifest.</h2>
              <p>The demo till may have been reset. Start with a PNR and we&apos;ll brew a fresh one.</p>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setPlacedId(null)
                  setStep('pnr')
                }}
              >
                Start a new order
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {step === 'menu' && trayCount > 0 && (
        <div className="pnr-mobile-bar">
          <span>
            <small>
              {trayCount} {trayCount === 1 ? 'item' : 'items'} in the tray
            </small>
            <strong>{money(trayTotal)}</strong>
          </span>
          <button className="btn btn-primary" onClick={() => setStep('checkout')}>
            Review
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 1 — PNR lookup                                                 */
/* ------------------------------------------------------------------ */

function LookupStep({
  initialPnr,
  autoLookup,
  onFound,
}: {
  initialPnr?: string
  autoLookup?: boolean
  onFound: (journey: Journey) => void
}) {
  const [value, setValue] = useState(initialPnr ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const autoRan = useRef(false)

  const readTicket = useCallback(
    async (raw: string) => {
      const clean = raw.replace(/\D/g, '')
      if (clean.length !== 10) {
        setError('That PNR needs 10 digits. Try a demo number below, or the 10 digits from your ticket.')
        return
      }
      setError('')

      const demo = findDemoJourney(clean)
      if (demo) {
        onFound(demo)
        return
      }

      setBusy(true)
      try {
        onFound(await lookupLiveJourney(clean))
      } catch (caught) {
        const fallback = lookupJourney(clean)
        if (!fallback) {
          setError('That PNR could not be read. Try one of the demo numbers below.')
          return
        }
        const reason =
          caught instanceof LivePnrError ? caught.message : 'The live PNR service is unavailable.'
        onFound({ ...fallback, source: 'fallback', liveNote: reason })
      } finally {
        setBusy(false)
      }
    },
    [onFound],
  )

  useEffect(() => {
    if (!autoLookup || autoRan.current) return
    const clean = value.replace(/\D/g, '')
    if (clean.length !== 10) return
    const timer = window.setTimeout(() => {
      if (autoRan.current) return
      autoRan.current = true
      void readTicket(clean)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [autoLookup, readTicket, value])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void readTicket(value)
  }

  return (
    <div className="pnr-lookup-grid">
      <div className="pnr-lookup-copy">
        <p className="pnr-kicker">Step 01 · PNR desk</p>
        <h1>
          Your ticket knows
          <br />
          <em>your seat.</em>
        </h1>
        <p className="pnr-lede">
          Give us the 10-digit PNR and we&rsquo;ll read the train, seat and upcoming stops from the live
          railway data. Invalid or flushed PNRs fall back to our fictional manifest, so the kettle never
          goes cold.
        </p>

        <ul className="pnr-benefits">
          <li>
            <span>
              <TrainFront size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>Pantry car, on the move</strong>
              <p>A runner walks your chai down the aisle to the berth.</p>
            </div>
          </li>
          <li>
            <span>
              <MapPin size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>Platform stall, at the halt</strong>
              <p>Pick a live stop. The local stall meets you at the coach door.</p>
            </div>
          </li>
          <li>
            <span>
              <ShieldCheck size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>OTP handover</strong>
              <p>The runner closes the order with the code on your screen.</p>
            </div>
          </li>
        </ul>

        <p className="pnr-demo-line">
          <Sparkles size={14} aria-hidden="true" />
          Live PNR lookup via ConfirmTkt. The four fictional demo numbers below skip the API and always
          work.
        </p>
      </div>

      <div className="pnr-lookup-card">
        <div className="pnr-lookup-card-head">
          <BrandMark className="pnr-lookup-mark" />
          <span>RailChai · onboard order</span>
          <span className="pnr-lookup-train">LIVE</span>
        </div>
        <div className="pnr-lookup-card-body">
          <p className="pnr-kicker">Find your journey</p>
          <h2>PNR, please.</h2>
          <p>The number is printed at the top of your ticket, right above the seat details.</p>

          <form onSubmit={submit} className="pnr-lookup-form">
            <label className="pnr-big-field">
              <span>
                <Ticket size={18} aria-hidden="true" />
                PNR number
              </span>
              <input
                aria-label="PNR number"
                inputMode="numeric"
                autoComplete="off"
                maxLength={10}
                placeholder="4837261950"
                value={value}
                onChange={(event) => {
                  setValue(event.target.value.replace(/\D/g, '').slice(0, 10))
                  if (error) setError('')
                }}
                autoFocus
              />
            </label>
            <button type="submit" className="btn btn-primary btn-wide" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle className="pnr-spin" size={17} aria-hidden="true" />
                  Reading live PNR…
                </>
              ) : (
                <>
                  Read my ticket
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
          </form>
          {error && (
            <p className="pnr-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              {error}
            </p>
          )}

          <p className="pnr-lookup-live">
            We try the live PNR service first. If the railway API has flushed the ticket or is down, the
            fictional demo route keeps the order moving.
          </p>

          <div className="pnr-demo-pnrs">
            <span>Demo passengers</span>
            <div>
              {demoPnrList.map((sample) => (
                <button
                  key={sample.pnr}
                  type="button"
                  className={value === sample.pnr ? 'is-selected' : ''}
                  onClick={() => {
                    setValue(sample.pnr)
                    setError('')
                  }}
                >
                  <strong>{sample.name}</strong>
                  <small>
                    {sample.pnr} · {sample.seat}
                  </small>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="pnr-lookup-card-foot">
          <span>Live PNR · ConfirmTkt</span>
          <span>Demo manifest fallback</span>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 2 — handover choice                                            */
/* ------------------------------------------------------------------ */

type DeliveryStepProps = {
  journey: Journey
  stops: StationStop[]
  mode: DeliveryMode
  stationId: string
  onMode: (mode: DeliveryMode) => void
  onStation: (id: string) => void
  onBack: () => void
  onContinue: () => void
}

function DeliveryStep({
  journey,
  stops,
  mode,
  stationId,
  onMode,
  onStation,
  onBack,
  onContinue,
}: DeliveryStepProps) {
  const [showAllStops, setShowAllStops] = useState(false)
  const station = stops.find((stop) => stop.id === stationId) ?? stops[0]
  const visibleStops = showAllStops ? stops : stops.slice(0, 10)

  return (
    <div className="pnr-step">
      <div className="pnr-step-head">
        <button className="pnr-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          PNR
        </button>
        <p className="pnr-kicker">Step 02 · Handover</p>
        <h2>
          Where should the chai
          <br />
          <em>meet you?</em>
        </h2>
        <p className="pnr-lede">
          {journey.seatPending ? (
            <>
              Your seat is still <strong>{journey.seatStatus ?? 'waitlisted'}</strong>. Pick a platform
              stop, or let the pantry runner find you by PNR and phone.
            </>
          ) : (
            <>
              Both routes land at {journeySeat(journey)}. One is faster. One comes with a platform crowd
              and a story.
            </>
          )}
        </p>
        <p className={`pnr-source-note is-${journey.source ?? 'demo'}`}>
          {journey.source === 'live' ? (
            <BadgeCheck size={15} aria-hidden="true" />
          ) : (
            <Sparkles size={15} aria-hidden="true" />
          )}
          <span>
            <strong>{journeySourceLabel(journey)}</strong>
            {journey.liveNote ? ` · ${journey.liveNote}` : ''}
          </span>
        </p>
      </div>

      <div className="pnr-delivery-layout">
        <div className="pnr-delivery-main">
          <div className="pnr-mode-grid" role="group" aria-label="Choose a handover method">
            <button
              type="button"
              className={`pnr-mode ${mode === 'train' ? 'is-selected' : ''}`}
              onClick={() => onMode('train')}
              aria-pressed={mode === 'train'}
            >
              <span className="pnr-mode-top">
                <span className="pnr-mode-icon">
                  <TrainFront size={20} aria-hidden="true" />
                </span>
                <span className="pnr-mode-tag">Fastest</span>
              </span>
              <strong>Pantry car, on the move</strong>
              <p>
                {journey.seatPending
                  ? 'A runner will find you by PNR and phone while the chart settles. No need to leave the window.'
                  : 'A runner walks it to your berth on the next aisle round. No need to leave the window.'}
              </p>
              <span className="pnr-mode-meta">{pantryName(journey)} · aisle service · 10–14 min</span>
              <span className="pnr-mode-pick">{mode === 'train' ? <Check size={15} /> : null}</span>
            </button>

            <button
              type="button"
              className={`pnr-mode ${mode === 'station' ? 'is-selected' : ''}`}
              onClick={() => onMode('station')}
              aria-pressed={mode === 'station'}
            >
              <span className="pnr-mode-top">
                <span className="pnr-mode-icon">
                  <MapPin size={20} aria-hidden="true" />
                </span>
                <span className="pnr-mode-tag">Station stop</span>
              </span>
              <strong>Platform stall, at the halt</strong>
              <p>A local stall brews it and a runner meets you at the coach door during the stop.</p>
              <span className="pnr-mode-meta">
                {stops.length} stops open · door handover · timed to the halt
              </span>
              <span className="pnr-mode-pick">{mode === 'station' ? <Check size={15} /> : null}</span>
            </button>
          </div>

          {mode === 'station' && (
            <div className="pnr-station-block">
              <div className="pnr-station-head">
                <span>Choose your stop</span>
                <span>{stops.length} stops · {journey.from} → {journey.to}</span>
              </div>
              <div className="pnr-station-grid">
                {visibleStops.map((stop) => (
                  <button
                    key={stop.id}
                    type="button"
                    className={`pnr-station ${stationId === stop.id ? 'is-selected' : ''}`}
                    onClick={() => onStation(stop.id)}
                    aria-pressed={stationId === stop.id}
                  >
                    <span className="pnr-station-top">
                      <strong>{stop.time}</strong>
                      <span>PF {stop.platform}</span>
                    </span>
                    <span className="pnr-station-name">{stop.name}</span>
                    <span className="pnr-station-vendor">{stop.vendorName}</span>
                  </button>
                ))}
              </div>
              {stops.length > 10 && (
                <button
                  type="button"
                  className="pnr-station-more"
                  onClick={() => setShowAllStops((previous) => !previous)}
                >
                  {showAllStops ? 'Show fewer stops' : `Show all ${stops.length} stops`}
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              )}
              <p className="pnr-station-warning">
                <AlertCircle size={15} aria-hidden="true" />
                {journey.seatPending ? (
                  <>Keep your phone handy and wait near the coach door. The runner will call your PNR.</>
                ) : (
                  <>
                    It&rsquo;s a short halt. Be at the door of {journey.coach} five minutes before{' '}
                    <strong>{station?.time}</strong>.
                  </>
                )}
              </p>
              {journey.source === 'live' && (
                <p className="pnr-station-source">
                  Times and platform numbers come from the live schedule. Check the station board at the
                  halt.
                </p>
              )}
            </div>
          )}

          <div className="pnr-step-actions">
            <button className="pnr-back" onClick={onBack}>
              <ArrowLeft size={16} aria-hidden="true" />
              Back
            </button>
            <button className="btn btn-primary" onClick={onContinue}>
              Build my tray
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        <JourneyTicket journey={journey} mode={mode} station={mode === 'station' ? station : undefined} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 3 — tray                                                       */
/* ------------------------------------------------------------------ */

type MenuStepProps = {
  journey: Journey
  mode: DeliveryMode
  station?: StationStop
  vendor: Vendor
  tray: Record<string, number>
  onAdd: (id: string) => void
  onRemove: (id: string) => void
  onBack: () => void
  onContinue: () => void
}

const menuFilters: { id: 'all' | Category; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'chai', label: 'Chai' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'specials', label: 'Specials' },
]

function MenuStep({ journey, mode, station, vendor, tray, onAdd, onRemove, onBack, onContinue }: MenuStepProps) {
  const [filter, setFilter] = useState<'all' | Category>('all')
  const [query, setQuery] = useState('')
  const items = products
    .filter((product) => (tray[product.id] ?? 0) > 0)
    .map((product) => ({ product, qty: tray[product.id] }))
  const count = items.reduce((sum, item) => sum + item.qty, 0)
  const total = items.reduce((sum, item) => sum + item.product.price * item.qty, 0)
  const search = query.trim().toLowerCase()
  const shown = products.filter((product) => {
    const categoryMatch = filter === 'all' || product.category === filter
    const searchMatch =
      search === '' ||
      product.name.toLowerCase().includes(search) ||
      product.tags.some((tag) => tag.toLowerCase().includes(search))
    return categoryMatch && searchMatch
  })

  return (
    <div className="pnr-step">
      <div className="pnr-step-head pnr-step-head--row">
        <div>
          <button className="pnr-back" onClick={onBack}>
            <ArrowLeft size={16} aria-hidden="true" />
            Handover
          </button>
          <p className="pnr-kicker">Step 03 · The tray</p>
          <h2>
            Build the tray.
            <br />
            <em>We&rsquo;ll walk it over.</em>
          </h2>
        </div>
        <div className="pnr-handover-pill">
          {mode === 'train' ? <TrainFront size={16} aria-hidden="true" /> : <MapPin size={16} aria-hidden="true" />}
          <span>
            <small>Handover</small>
            <strong>
              {mode === 'train' ? `${pantryName(journey)} · aisle run` : `${station?.name} · PF ${station?.platform} · ${station?.time}`}
            </strong>
          </span>
          <em>{journeySeat(journey)}</em>
        </div>
      </div>

      <div className="pnr-menu-layout">
        <div className="pnr-menu-main">
          <div className="pnr-menu-tools">
            <div className="filter-row" role="group" aria-label="Filter the tray menu">
              {menuFilters.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`filter-btn ${filter === entry.id ? 'is-active' : ''}`}
                  onClick={() => setFilter(entry.id)}
                  aria-pressed={filter === entry.id}
                >
                  {entry.label}
                  <span className="filter-count">
                    {entry.id === 'all' ? products.length : products.filter((product) => product.category === entry.id).length}
                  </span>
                </button>
              ))}
            </div>
            <label className="pnr-search">
              <Search size={15} aria-hidden="true" />
              <span className="sr-only">Search the tray menu</span>
              <input
                type="search"
                placeholder="Search chai or snacks"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </div>

          <div className="pnr-dish-list">
            {shown.map((product) => {
              const qty = tray[product.id] ?? 0
              return (
                <article className={`pnr-dish ${qty > 0 ? 'has-qty' : ''}`} key={product.id}>
                  <span className="pnr-dish-no">{product.no}</span>
                  <div className="pnr-dish-main">
                    <div className="pnr-dish-title">
                      <h3>{product.name}</h3>
                      {product.hindi && <span>{product.hindi}</span>}
                      {product.badge && <em>{product.badge}</em>}
                    </div>
                    <p>{product.desc}</p>
                    <div className="pnr-dish-tags">
                      {product.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                  <div className="pnr-dish-actions">
                    <strong>{money(product.price)}</strong>
                    {qty === 0 ? (
                      <button type="button" className="pnr-add" onClick={() => onAdd(product.id)}>
                        Add
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    ) : (
                      <div className="qty pnr-qty" aria-label={`Quantity for ${product.name}`}>
                        <button type="button" onClick={() => onRemove(product.id)} aria-label={`One less ${product.name}`}>
                          <Minus size={13} aria-hidden="true" />
                        </button>
                        <span aria-live="polite">{qty}</span>
                        <button type="button" onClick={() => onAdd(product.id)} aria-label={`One more ${product.name}`}>
                          <Plus size={13} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
            {shown.length === 0 && (
              <div className="pnr-empty">
                <CupSoda size={30} aria-hidden="true" />
                <p>No cups match that search. Try “masala” or clear the filter.</p>
              </div>
            )}
          </div>
        </div>

        <aside className="pnr-tray-aside">
          <div className="pnr-tray">
            <div className="pnr-tray-head">
              <span>Your tray</span>
              <span>{count} {count === 1 ? 'item' : 'items'}</span>
            </div>

            {items.length === 0 ? (
              <div className="pnr-tray-empty">
                <CupSoda size={26} aria-hidden="true" />
                <p>The tray is empty. The kettle is not.</p>
              </div>
            ) : (
              <ul className="pnr-tray-lines">
                {items.map(({ product, qty }) => (
                  <li key={product.id}>
                    <span>
                      {qty} × {product.name}
                    </span>
                    <strong>{money(product.price * qty)}</strong>
                  </li>
                ))}
              </ul>
            )}

            <div className="pnr-tray-total">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>
            <button className="btn btn-primary btn-wide" onClick={onContinue} disabled={count === 0}>
              Review order
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className="pnr-tray-vendor">
              <ChefHat size={13} aria-hidden="true" />
              {mode === 'train' ? `${pantryName(journey)} is on shift.` : `${vendor.name} is on shift.`}
            </p>
          </div>

          <div className="pnr-tray-note">
            <ReceiptText size={15} aria-hidden="true" />
            <p>
              Chai is brewed after you order. Handover code and live status arrive at the next step.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 4 — checkout                                                   */
/* ------------------------------------------------------------------ */

type CheckoutStepProps = {
  journey: Journey
  mode: DeliveryMode
  station?: StationStop
  vendor: Vendor
  trayItems: TrayItem[]
  note: string
  name: string
  phone: string
  payment: PaymentMethod
  onNote: (value: string) => void
  onName: (value: string) => void
  onPhone: (value: string) => void
  onPayment: (value: PaymentMethod) => void
  onBack: () => void
  onPlace: (details: { name: string; phone: string; note: string; payment: PaymentMethod }) => void
}

function CheckoutStep({
  journey,
  mode,
  station,
  vendor,
  trayItems,
  note,
  name,
  phone,
  payment,
  onNote,
  onName,
  onPhone,
  onPayment,
  onBack,
  onPlace,
}: CheckoutStepProps) {
  const [error, setError] = useState('')
  const count = trayItems.reduce((sum, item) => sum + item.qty, 0)
  const total = trayItems.reduce((sum, item) => sum + item.product.price * item.qty, 0)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const clean = phone.replace(/\D/g, '')
    if (!name.trim()) {
      setError('Please put a name on the tray.')
      return
    }
    if (clean.length < 10) {
      setError('The runner needs a 10-digit phone number in case the berth moves.')
      return
    }
    setError('')
    onPlace({ name: name.trim(), phone: phone.trim(), note, payment })
  }

  return (
    <div className="pnr-step">
      <div className="pnr-step-head pnr-step-head--row">
        <div>
          <button className="pnr-back" onClick={onBack}>
            <ArrowLeft size={16} aria-hidden="true" />
            Tray
          </button>
          <p className="pnr-kicker">Step 04 · Review</p>
          <h2>
            One last look
            <br />
            <em>before the kettle.</em>
          </h2>
        </div>
        <div className="pnr-handover-pill">
          {mode === 'train' ? <TrainFront size={16} aria-hidden="true" /> : <MapPin size={16} aria-hidden="true" />}
          <span>
            <small>Delivery to</small>
            <strong>
              {mode === 'train' ? 'Pantry car · aisle run' : `${station?.full} · PF ${station?.platform}`}
            </strong>
          </span>
          <em>{journeySeat(journey)}</em>
        </div>
      </div>

      <form id="pnr-checkout-form" className="pnr-checkout-layout" onSubmit={submit}>
        <div className="pnr-checkout-main">
          <section className="pnr-panel">
            <div className="pnr-panel-head">
              <span className="pnr-panel-no">A</span>
              <div>
                <h3>Passenger on the tray</h3>
                <p>Printed on the receipt, shouted down the aisle.</p>
              </div>
            </div>
            <div className="pnr-field-grid">
              <label className="pnr-field">
                <span>Name</span>
                <input
                  value={name}
                  onChange={(event) => onName(event.target.value)}
                  placeholder="e.g. Meera Kulkarni"
                  maxLength={40}
                  required
                />
              </label>
              <label className="pnr-field">
                <span>Phone</span>
                <div className="pnr-field-icon">
                  <Phone size={15} aria-hidden="true" />
                  <input
                    value={phone}
                    onChange={(event) => onPhone(event.target.value)}
                    inputMode="tel"
                    placeholder="98200 42137"
                    maxLength={14}
                  />
                </div>
              </label>
            </div>
            <label className="pnr-field pnr-field--wide">
              <span>Note for the chaiwala · optional</span>
              <input
                value={note}
                onChange={(event) => onNote(event.target.value)}
                placeholder="Kam cheeni, extra ginger, no chai-related small talk…"
                maxLength={80}
              />
            </label>
            <div className="pnr-seat-row">
              <span>
                <TrainFront size={15} aria-hidden="true" />
                {journey.trainNo} · {journey.trainName}
              </span>
              <span>
                PNR <strong>{journey.pnr}</strong>
              </span>
              <span>
                Seat <strong>{journeySeat(journey)}</strong>
              </span>
            </div>
          </section>

          <section className="pnr-panel">
            <div className="pnr-panel-head">
              <span className="pnr-panel-no">B</span>
              <div>
                <h3>Pay the runner</h3>
                <p>Demo till — nothing is charged here. Settle up on delivery.</p>
              </div>
            </div>
            <div className="pnr-pay-grid">
              <label className={`pnr-pay ${payment === 'upi' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={payment === 'upi'}
                  onChange={() => onPayment('upi')}
                />
                <span className="pnr-pay-icon">
                  <ScanLine size={19} aria-hidden="true" />
                </span>
                <span>
                  <strong>UPI on delivery</strong>
                  <small>Scan the runner&rsquo;s QR</small>
                </span>
                <span className="pnr-pay-check">{payment === 'upi' ? <Check size={14} /> : null}</span>
              </label>
              <label className={`pnr-pay ${payment === 'cash' ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  checked={payment === 'cash'}
                  onChange={() => onPayment('cash')}
                />
                <span className="pnr-pay-icon">
                  <IndianRupee size={19} aria-hidden="true" />
                </span>
                <span>
                  <strong>Cash</strong>
                  <small>Keep small notes handy</small>
                </span>
                <span className="pnr-pay-check">{payment === 'cash' ? <Check size={14} /> : null}</span>
              </label>
            </div>
          </section>

          <section className="pnr-panel pnr-panel--handover">
            <div className="pnr-panel-head">
              <span className="pnr-panel-no">C</span>
              <div>
                <h3>Handover</h3>
                <p>
                  {mode === 'train'
                    ? journey.seatPending
                      ? 'The pantry runner will find you by PNR and phone while the chart settles. Keep an eye on the aisle.'
                      : 'The pantry runner walks it to your berth. Keep an eye on the aisle.'
                    : `${station?.full} · platform ${station?.platform} · ${station?.time}. Be at the door five minutes early.`}
                </p>
              </div>
            </div>
            <div className="pnr-handover-strip">
              <span className="pnr-handover-icon">
                <ChefHat size={18} aria-hidden="true" />
              </span>
              <span>
                <small>Brewing at</small>
                <strong>{vendor.name}</strong>
              </span>
              <span>
                <small>Runner</small>
                <strong>{mode === 'train' ? 'Pantry runner · assigned on pickup' : 'Platform runner · assigned on pickup'}</strong>
              </span>
              <span>
                <small>ETA</small>
                <strong>{mode === 'train' ? '10–14 min' : `${station?.time} at the door`}</strong>
              </span>
            </div>
          </section>

          {error && (
            <p className="pnr-error pnr-error--checkout" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              {error}
            </p>
          )}
        </div>

        <aside className="pnr-summary-aside">
          <div className="pnr-summary">
            <div className="pnr-summary-head">
              <ReceiptText size={17} aria-hidden="true" />
              <span>Order slip</span>
              <span>{count} {count === 1 ? 'item' : 'items'}</span>
            </div>
            <ul className="pnr-summary-lines">
              {trayItems.map(({ product, qty }) => (
                <li key={product.id}>
                  <span className="pnr-summary-qty">{qty}×</span>
                  <span className="pnr-summary-name">{product.name}</span>
                  <span>{money(product.price * qty)}</span>
                </li>
              ))}
            </ul>
            <div className="pnr-summary-total">
              <span>Total · pay on delivery</span>
              <strong>{money(total)}</strong>
            </div>
            <button type="submit" className="btn btn-primary btn-wide" disabled={count === 0}>
              {mode === 'train' ? 'Send to pantry car' : `Send to ${station?.name} stall`}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className="pnr-summary-fine">
              No payment is taken online. The runner will collect cash or UPI at the berth.
            </p>
          </div>

          <div className="pnr-otp-note">
            <BadgeCheck size={16} aria-hidden="true" />
            <p>
              A 4-digit handover code appears in Track once a runner picks up your tray. Share it only at
              delivery.
            </p>
          </div>
        </aside>
      </form>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 5 — tracking                                                   */
/* ------------------------------------------------------------------ */

const statusCopy: Record<Order['status'], string> = {
  placed: 'The slip is in. The vendor has been pinged.',
  accepted: 'Accepted at the counter. Your cups are in the queue.',
  preparing: 'Kettle on. Tea is being boiled, not microwaved.',
  ready: 'Packed and waiting for a runner to pick it up.',
  picked_up: 'A runner is walking the tray to your berth.',
  delivered: 'Handed over at the berth. Enjoy the view.',
  cancelled: 'Cancelled. A refund has been raised to the passenger.',
}

function TrackStep({
  order,
  onMore,
  onOpenOps,
}: {
  order: Order
  onMore: () => void
  onOpenOps: (focus: { role: OpsRole; vendorId?: string }) => void
}) {
  const currentIndex = orderFlow.indexOf(order.status)
  const counts = order.items.reduce((sum, item) => sum + item.qty, 0)
  const isDelivered = order.status === 'delivered'
  const isCancelled = order.status === 'cancelled'
  const showOtp = order.status === 'picked_up' || isDelivered
  const timelineFor = (status: Order['status']) => order.timeline.find((entry) => entry.status === status)

  return (
    <div className="pnr-step">
      <div className="pnr-track-hero">
        <div>
          <p className="pnr-kicker">Step 05 · Track</p>
          <h2>
            {isDelivered ? (
              <>
                Delivered.
                <br />
                <em>Enjoy the view.</em>
              </>
            ) : isCancelled ? (
              <>
                Order off
                <br />
                <em>the manifest.</em>
              </>
            ) : (
              <>
                Your chai is
                <br />
                <em>on the manifest.</em>
              </>
            )}
          </h2>
          <p className="pnr-lede">
            Order {order.id} · placed {timeAgo(order.createdAt)} · {counts} {counts === 1 ? 'item' : 'items'}{' '}
            · {order.mode === 'train' ? 'pantry run' : `${order.stationName ?? 'platform'} handover`}
          </p>
        </div>
        <div className={`pnr-stamp pnr-stamp--${statusMeta[order.status].tone}`}>
          <span>RailChai</span>
          <strong>{statusMeta[order.status].short}</strong>
          <span>{clockTime(order.updatedAt)}</span>
        </div>
      </div>

      <div className="pnr-track-layout">
        <section className="pnr-receipt">
          <div className="pnr-receipt-head">
            <div>
              <span>
                RailChai · {order.journey.source === 'live' ? 'live PNR slip' : 'pantry slip'}
              </span>
              <strong>{order.id}</strong>
            </div>
            <span className="pnr-receipt-train">{order.journey.trainNo}</span>
          </div>

          <div className="pnr-receipt-section">
            <span className="pnr-receipt-label">Passenger</span>
            <div className="pnr-receipt-row">
              <strong>{order.journey.passenger || 'Passenger'}</strong>
              <span>{journeySeat(order.journey)}</span>
            </div>
            <div className="pnr-receipt-row pnr-receipt-row--muted">
              <span>PNR {order.pnr}</span>
              <span>{maskPhone(order.journey.phone)}</span>
            </div>
          </div>

          <div className="pnr-receipt-section">
            <span className="pnr-receipt-label">Handover</span>
            <div className="pnr-receipt-handover">
              <span className="pnr-handover-icon">
                {order.mode === 'train' ? <TrainFront size={17} /> : <MapPin size={17} />}
              </span>
              <div>
                <strong>
                  {order.mode === 'train'
                    ? 'Pantry car · aisle delivery'
                    : `${order.stationFull ?? order.stationName} · PF ${order.platform ?? '—'}`}
                </strong>
                <span>
                  {order.mode === 'train'
                    ? order.journey.seatPending
                      ? `A runner will find you by PNR and phone · ${order.journey.seatStatus ?? 'chart pending'}.`
                      : `A runner will walk it to ${order.journey.coach} · berth ${journeyBerth(order.journey)}.`
                    : order.journey.seatPending
                      ? `Meet at the platform door around ${order.stationTime ?? 'the halt'}; the runner will call your PNR.`
                      : `Meet at the door of ${order.journey.coach} around ${order.stationTime ?? 'the halt'}.`}
                </span>
              </div>
            </div>
            <div className="pnr-receipt-vendors">
              <span>
                <small>Vendor</small>
                <strong>{order.vendorName}</strong>
              </span>
              <span>
                <small>Runner</small>
                <strong>{order.partnerName ?? 'Awaiting pickup'}</strong>
              </span>
              <span>
                <small>Payment</small>
                <strong>{order.payment === 'upi' ? 'UPI on delivery' : 'Cash on delivery'}</strong>
              </span>
            </div>
          </div>

          <div className="pnr-receipt-section">
            <span className="pnr-receipt-label">Tray</span>
            <ul className="pnr-receipt-items">
              {order.items.map((item) => (
                <li key={item.productId}>
                  <span>{item.qty} × {item.name}</span>
                  <span>{money(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
            {order.note && <p className="pnr-receipt-note">“{order.note}”</p>}
            <div className="pnr-receipt-total">
              <span>Total · pay on delivery</span>
              <strong>{money(order.total)}</strong>
            </div>
          </div>

          {showOtp && (
            <div className={`pnr-otp ${isDelivered ? 'is-used' : ''}`}>
              <span>
                {isDelivered ? <BadgeCheck size={16} aria-hidden="true" /> : <ShieldCheck size={16} aria-hidden="true" />}
                {isDelivered ? 'Handover code verified' : 'Handover code'}
              </span>
              <strong>{order.otp}</strong>
              <p>
                {isDelivered
                  ? 'The runner closed this order with the code.'
                  : 'Show this to the runner at the berth. Do not share it before pickup.'}
              </p>
            </div>
          )}

          <div className="pnr-receipt-foot">
            <span>
              {order.mode === 'train'
                ? order.journey.seatPending
                  ? 'Pantry car · seat pending'
                  : `${journeyCoach(order.journey)} · Pantry car`
                : `${order.stationName} stall`}
            </span>
            <span>
              {order.journey.trainNo} {order.journey.from} → {order.journey.to} ·{' '}
              {order.journey.travelDate}
            </span>
          </div>
          <div className="pnr-receipt-barcode" aria-hidden="true" />
        </section>

        <section className="pnr-track-panel" aria-live="polite">
          <div className="pnr-track-panel-head">
            <div>
              <span>Live status</span>
              <strong>{statusMeta[order.status].label}</strong>
            </div>
            <span className="pnr-track-updated">Updated {timeAgo(order.updatedAt)}</span>
          </div>

          {isCancelled ? (
            <div className="pnr-cancelled">
              <AlertCircle size={26} aria-hidden="true" />
              <h3>Order cancelled</h3>
              <p>{statusCopy.cancelled}</p>
              <p className="pnr-cancelled-meta">
                Cancelled by {order.timeline[order.timeline.length - 1]?.by} at {clockTime(order.updatedAt)}.
              </p>
            </div>
          ) : (
            <ol className="pnr-track-steps">
              {orderFlow.map((status, index) => {
                const entry = timelineFor(status)
                const done = currentIndex > index || isDelivered
                const active = currentIndex === index && !isDelivered
                return (
                  <li key={status} className={`${done ? 'is-done' : ''} ${active ? 'is-active' : ''}`}>
                    <span className="pnr-track-marker">
                      {done ? <Check size={13} aria-hidden="true" /> : active ? <Clock size={13} aria-hidden="true" /> : index + 1}
                    </span>
                    <div className="pnr-track-copy">
                      <div>
                        <strong>{statusMeta[status].label}</strong>
                        {entry && <time>{clockTime(entry.at)}</time>}
                      </div>
                      <p>{statusMeta[status].tone === 'new' ? statusCopy.placed : statusCopy[status]}</p>
                      {entry?.by && <span>{entry.by}</span>}
                    </div>
                  </li>
                )
              })}
            </ol>
          )}

          <div className="pnr-track-people">
            <div>
              <span className="pnr-person-avatar">{order.vendorName.slice(0, 2).toUpperCase()}</span>
              <span>
                <small>Vendor</small>
                <strong>{order.vendorName}</strong>
              </span>
            </div>
            <div>
              <span className="pnr-person-avatar">{order.partnerName ? order.partnerName.slice(0, 2).toUpperCase() : '—'}</span>
              <span>
                <small>Runner</small>
                <strong>{order.partnerName ?? 'Not assigned yet'}</strong>
              </span>
            </div>
          </div>

          <div className="pnr-track-demo">
            <ShieldCheck size={16} aria-hidden="true" />
            <p>
              <strong>Demo shift.</strong> Move this order along in the crew console — accept it at the
              counter, brew it, then hand it to a runner. This screen updates live.
            </p>
          </div>

          <div className="pnr-track-actions">
            <button className="btn btn-primary" onClick={() => onOpenOps({ role: 'vendor', vendorId: order.vendorId })}>
              <ChefHat size={17} aria-hidden="true" />
              Open vendor console
            </button>
            <button className="btn btn-ghost" onClick={() => onOpenOps({ role: 'delivery' })}>
              <Bike size={17} aria-hidden="true" />
              Delivery board
            </button>
          </div>

          <button className="pnr-more-link" onClick={onMore}>
            Order something else
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </section>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Shared journey ticket                                               */
/* ------------------------------------------------------------------ */

function JourneyTicket({
  journey,
  mode,
  station,
}: {
  journey: Journey
  mode: DeliveryMode
  station?: StationStop
}) {
  return (
    <aside className="pnr-journey">
      <div className="pnr-journey-top">
        <span className="pnr-journey-train">{journey.trainNo}</span>
        <div>
          <strong>{journey.trainName}</strong>
          <span>{journey.travelDate} · departs {journey.departure}</span>
        </div>
        <span className="pnr-journey-class">{journey.travelClass ?? journeyCoach(journey)}</span>
      </div>

      <div className="pnr-journey-route">
        <div>
          <small>From</small>
          <strong>{journey.from}</strong>
          <span>{journey.departure}</span>
        </div>
        <span className="pnr-journey-line" aria-hidden="true">
          <TrainFront size={16} />
        </span>
        <div className="is-right">
          <small>To</small>
          <strong>{journey.to}</strong>
          <span>{journey.arrival}</span>
        </div>
      </div>

      <div className="pnr-journey-grid">
        <div>
          <small>Passenger</small>
          <strong>{journey.passenger || 'Add at checkout'}</strong>
        </div>
        <div>
          <small>Seat</small>
          <strong>{journeySeat(journey)}</strong>
        </div>
        <div>
          <small>PNR</small>
          <strong>{journey.pnr}</strong>
        </div>
        <div>
          <small>Phone</small>
          <strong>{maskPhone(journey.phone)}</strong>
        </div>
      </div>

      <div className="pnr-journey-handover">
        <MapPin size={16} aria-hidden="true" />
        <span>
          <small>Handover</small>
          <strong>
            {mode === 'train'
              ? 'Pantry car · aisle delivery'
              : `${station?.full ?? 'Platform'} · PF ${station?.platform ?? '—'} · ${station?.time ?? ''}`}
          </strong>
          <em>{mode === 'train' ? 'Runner assigned at pickup' : station?.vendorName}</em>
        </span>
      </div>

      <p className={`pnr-journey-fine is-${journey.source ?? 'demo'}`}>
        <Ticket size={12} aria-hidden="true" />
        {journeySourceLabel(journey)}
      </p>
    </aside>
  )
}
