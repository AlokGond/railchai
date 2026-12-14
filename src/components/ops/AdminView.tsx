import { useEffect, useRef, useState } from 'react'
import {
  Bike,
  CupSoda,
  IndianRupee,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Store,
  TrainFront,
} from 'lucide-react'
import {
  journeyBerth,
  journeyCoach,
  partners,
  statusMeta,
  vendorsForOrders,
} from '../../ops/data'
import { money, timeAgo } from '../../ops/format'
import type { Order } from '../../ops/types'
import { EmptyState, Kpi, OpsPanelHead, StatusPill } from './OpsBits'

type AdminViewProps = {
  orders: Order[]
  onReset: () => void
}

type AdminFilter = 'all' | 'new' | 'brewing' | 'ready' | 'out' | 'done'

const filterLabels: { id: AdminFilter; label: string }[] = [
  { id: 'all', label: 'All slips' },
  { id: 'new', label: 'New' },
  { id: 'brewing', label: 'Brewing' },
  { id: 'ready', label: 'Ready' },
  { id: 'out', label: 'On the run' },
  { id: 'done', label: 'Delivered' },
]

function matchesFilter(order: Order, filter: AdminFilter): boolean {
  if (filter === 'all') return true
  if (filter === 'new') return order.status === 'placed'
  if (filter === 'brewing') return order.status === 'accepted' || order.status === 'preparing'
  if (filter === 'ready') return order.status === 'ready'
  if (filter === 'out') return order.status === 'picked_up'
  return order.status === 'delivered'
}

function traySummary(order: Order): string {
  return order.items
    .slice(0, 2)
    .map((item) => `${item.qty}× ${item.name}`)
    .join(', ')
}

export function AdminView({ orders, onReset }: AdminViewProps) {
  const [filter, setFilter] = useState<AdminFilter>('all')
  const [resetNote, setResetNote] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  const active = orders.filter((order) =>
    ['placed', 'accepted', 'preparing', 'ready', 'picked_up'].includes(order.status),
  )
  const delivered = orders.filter((order) => order.status === 'delivered')
  const awaiting = orders.filter((order) => order.status === 'ready')
  const onRun = orders.filter((order) => order.status === 'picked_up')
  const cupsMoving = active.reduce((sum, order) => sum + order.items.reduce((count, item) => count + item.qty, 0), 0)
  const revenue = delivered.reduce((sum, order) => sum + order.total, 0)
  const filtered = orders.filter((order) => matchesFilter(order, filter))
  const countFor = (id: AdminFilter) => orders.filter((order) => matchesFilter(order, id)).length
  const vendorOptions = vendorsForOrders(orders)

  const events = orders
    .flatMap((order) => order.timeline.map((entry) => ({ order, entry })))
    .sort((a, b) => b.entry.at - a.entry.at)
    .slice(0, 7)

  const handleReset = () => {
    onReset()
    setResetNote(true)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setResetNote(false), 2800)
  }

  return (
    <div className="ops-view">
      <div className="ops-view-head">
        <div className="ops-view-title">
          <p className="ops-kicker">Admin console · control room</p>
          <h1>All aboard. All accounted for.</h1>
          <p>
            One live board for every PNR order — pantry runs, platform handovers, vendor queues and the
            runners stitching it together.
          </p>
        </div>

        <div className="ops-admin-actions">
          <span className="ops-live-chip">
            <span className="ops-online-dot" aria-hidden="true" />
            Live · {active.length} open slips
          </span>
          <button className="ops-btn ops-btn--ghost" onClick={handleReset}>
            <RefreshCw size={14} aria-hidden="true" />
            Reset demo data
          </button>
          {resetNote && <span className="ops-reset-note">Demo manifest reset</span>}
        </div>
      </div>

      <div className="ops-kpi-row">
        <Kpi label="Open orders" value={active.length} note={`${orders.filter((order) => order.status === 'placed').length} new · ${onRun.length} on the run`} accent />
        <Kpi label="Collected today" value={money(revenue)} note={`${delivered.length} delivered · demo till`} />
        <Kpi label="Awaiting pickup" value={awaiting.length} note="Packed at the counter" />
        <Kpi label="Cups in motion" value={cupsMoving} note="Across pantry and platform" />
      </div>

      <section className="ops-panel ops-panel--table">
        <div className="ops-panel-head">
          <div>
            <span className="ops-panel-kicker">Live manifest</span>
            <h2>Every order on the run</h2>
          </div>
          <span className="ops-panel-side">
            <ShieldCheck size={13} aria-hidden="true" /> {orders.length} total slips
          </span>
        </div>

        <div className="ops-filter-row" role="group" aria-label="Filter orders">
          {filterLabels.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`filter-btn ${filter === entry.id ? 'is-active' : ''}`}
              aria-pressed={filter === entry.id}
              onClick={() => setFilter(entry.id)}
            >
              {entry.label}
              <span className="filter-count">{countFor(entry.id)}</span>
            </button>
          ))}
        </div>

        <div className="ops-table-wrap">
          <table className="ops-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Passenger</th>
                <th>Seat</th>
                <th>Handover</th>
                <th className="ops-col-tray">Tray</th>
                <th>Value</th>
                <th className="ops-col-vendor">Vendor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span className="ops-table-id">{order.id}</span>
                    <small>{timeAgo(order.createdAt)}</small>
                  </td>
                  <td>
                    <strong>{order.journey.passenger}</strong>
                    <small>PNR {order.pnr}</small>
                  </td>
                  <td>
                    <strong>{journeyCoach(order.journey)}</strong>
                    <small>
                      {order.journey.seatPending
                        ? order.journey.seatStatus ?? 'Chart pending'
                        : `Berth ${journeyBerth(order.journey)}`}
                    </small>
                  </td>
                  <td>
                    <span className={`ops-handover-cell ${order.mode === 'train' ? 'is-train' : 'is-station'}`}>
                      {order.mode === 'train' ? <TrainFront size={13} /> : <MapPin size={13} />}
                      {order.mode === 'train' ? 'Pantry aisle' : `${order.stationName} · PF ${order.platform}`}
                    </span>
                    <small>{order.mode === 'train' ? 'Runs with the train' : order.stationTime}</small>
                  </td>
                  <td className="ops-col-tray">
                    <span>{traySummary(order)}</span>
                    <small>
                      {order.items.reduce((sum, item) => sum + item.qty, 0)}{' '}
                      {order.items.reduce((sum, item) => sum + item.qty, 0) === 1 ? 'item' : 'items'} ·{' '}
                      {order.payment === 'upi' ? 'UPI' : 'Cash'}
                    </small>
                  </td>
                  <td>
                    <strong>{money(order.total)}</strong>
                  </td>
                  <td className="ops-col-vendor">
                    <span>{order.vendorName}</span>
                    <small>{order.partnerName ?? 'No runner yet'}</small>
                  </td>
                  <td>
                    <StatusPill status={order.status} />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <EmptyState
                      icon={<CupSoda size={22} />}
                      title="No slips in this queue"
                      copy="Try another filter. The kettle has not stopped."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="ops-admin-bottom">
        <section className="ops-panel">
          <OpsPanelHead
            kicker="Supply side"
            title="Counters & pantry"
            side={<Store size={14} aria-hidden="true" />}
          />
          <div className="ops-fleet-list">
            {vendorOptions.map((vendor) => {
              const queue = orders.filter(
                (order) =>
                  order.vendorId === vendor.id &&
                  !['delivered', 'cancelled'].includes(order.status),
              ).length
              return (
                <div className="ops-fleet-row" key={vendor.id}>
                  <span className="ops-avatar">{vendor.initials}</span>
                  <span className="ops-fleet-name">
                    <strong>{vendor.name}</strong>
                    <small>{vendor.type === 'pantry' ? 'Pantry car · coach C' : `${vendor.stationName} · PF ${vendor.platform}`}</small>
                  </span>
                  <span className="ops-fleet-queue">{queue} open</span>
                  <span className="ops-online-label">
                    <span className="ops-online-dot" aria-hidden="true" />
                    {vendor.online ? 'On' : 'Off'}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="ops-panel">
          <OpsPanelHead
            kicker="Last mile"
            title="Runners on shift"
            side={<Bike size={14} aria-hidden="true" />}
          />
          <div className="ops-fleet-list">
            {partners.map((partner) => {
              const runs = orders.filter(
                (order) => order.partnerId === partner.id && order.status === 'picked_up',
              ).length
              return (
                <div className="ops-fleet-row" key={partner.id}>
                  <span className="ops-avatar">{partner.initials}</span>
                  <span className="ops-fleet-name">
                    <strong>{partner.name}</strong>
                    <small>{partner.zone}</small>
                  </span>
                  <span className="ops-fleet-queue">{runs} on run</span>
                  <span className="ops-online-label">
                    <span className="ops-online-dot" aria-hidden="true" />
                    {partner.online ? 'On' : 'Off'}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="ops-panel">
          <OpsPanelHead kicker="Live feed" title="What just moved" side={<IndianRupee size={14} aria-hidden="true" />} />
          <div className="ops-feed">
            {events.map(({ order, entry }) => (
              <div className="ops-feed-row" key={`${order.id}-${entry.status}-${entry.at}`}>
                <span className={`ops-feed-dot is-${statusMeta[entry.status].tone}`} aria-hidden="true" />
                <span className="ops-feed-copy">
                  <strong>
                    {order.id} · {statusMeta[entry.status].short}
                  </strong>
                  <small>
                    {entry.by} · {order.journey.passenger}
                  </small>
                </span>
                <time>{timeAgo(entry.at)}</time>
              </div>
            ))}
            {events.length === 0 && (
              <EmptyState icon={<PackageCheck size={22} />} title="Nothing moving yet" copy="Timeline events appear here." />
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
