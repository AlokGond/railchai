import { Check, ChefHat, CupSoda, IndianRupee, MapPin, PackageCheck, Store, TrainFront } from 'lucide-react'
import { journeyBerth, journeySeat, statusMeta, vendorsForOrders } from '../../ops/data'
import { money, timeAgo } from '../../ops/format'
import { vendorAdvance } from '../../ops/store'
import type { Order } from '../../ops/types'
import { EmptyState, Kpi, ModeTag, OrderItems } from './OpsBits'

type VendorViewProps = {
  orders: Order[]
  vendorId: string
  onVendor: (id: string) => void
}

export function VendorView({ orders, vendorId, onVendor }: VendorViewProps) {
  const vendorOptions = vendorsForOrders(orders)
  const vendor = vendorOptions.find((entry) => entry.id === vendorId) ?? vendorOptions[0]
  const vendorOrders = orders.filter((order) => order.vendorId === vendor.id)
  const newOrders = vendorOrders.filter((order) => order.status === 'placed')
  const kettle = vendorOrders.filter((order) => order.status === 'accepted' || order.status === 'preparing')
  const ready = vendorOrders.filter((order) => order.status === 'ready')
  const delivered = vendorOrders.filter((order) => order.status === 'delivered')
  const cups = delivered.reduce((sum, order) => sum + order.items.reduce((count, item) => count + item.qty, 0), 0)
  const revenue = delivered.reduce((sum, order) => sum + order.total, 0)

  const advance = (order: Order) => {
    vendorAdvance(order.id, vendor.name)
  }

  return (
    <div className="ops-view">
      <div className="ops-view-head">
        <div className="ops-view-title">
          <p className="ops-kicker">{vendor.type === 'pantry' ? 'Pantry board · onboard' : 'Platform board'}</p>
          <h1>{vendor.name}</h1>
          <p>
            {vendor.type === 'pantry'
              ? 'Every cup on this board goes down an aisle. Accept, brew, pack, and hand it to a runner.'
              : `Orders handed over at ${vendor.stationName ?? 'this stop'}. Brew them before the halt, not after.`}
          </p>
        </div>

        <div className="ops-shift-card">
          <span className="ops-avatar ops-avatar--lg">{vendor.initials}</span>
          <div>
            <strong>
              <span className="ops-online-dot" aria-hidden="true" />
              On shift · 05:30–23:00
            </strong>
            <span>{vendor.type === 'pantry' ? 'Pantry car · bay 4' : `${vendor.stationName} · PF ${vendor.platform}`}</span>
          </div>
          <label className="ops-shift-select">
            <Store size={14} aria-hidden="true" />
            <span className="sr-only">Switch vendor stall</span>
            <select value={vendor.id} onChange={(event) => onVendor(event.target.value)}>
              <optgroup label="Onboard">
                {vendorOptions
                  .filter((entry) => entry.type === 'pantry')
                  .map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Platform stalls">
                {vendorOptions
                  .filter((entry) => entry.type === 'station')
                  .map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
              </optgroup>
            </select>
          </label>
        </div>
      </div>

      <div className="ops-kpi-row">
        <Kpi label="New orders" value={newOrders.length} note="Waiting for a yes" accent={newOrders.length > 0} />
        <Kpi label="In the kettle" value={kettle.length} note="Accepted or brewing" />
        <Kpi label="Ready for pickup" value={ready.length} note="Runner pinged" />
        <Kpi label="Handed over today" value={cups} note={`${delivered.length} orders · ${money(revenue)} collected`} />
      </div>

      <div className="ops-vendor-board">
        <section className="ops-board-col">
          <div className="ops-board-head">
            <span>
              <span className="ops-board-dot ops-board-dot--new" aria-hidden="true" />
              New orders
            </span>
            <em>{newOrders.length}</em>
          </div>
          {newOrders.length === 0 ? (
            <EmptyState
              icon={<CupSoda size={22} />}
              title="No new slips"
              copy="PNR orders routed to this counter will land here."
            />
          ) : (
            newOrders.map((order) => (
              <VendorOrderCard key={order.id} order={order} onAdvance={() => advance(order)} />
            ))
          )}
        </section>

        <section className="ops-board-col">
          <div className="ops-board-head">
            <span>
              <span className="ops-board-dot ops-board-dot--kettle" aria-hidden="true" />
              In the kettle
            </span>
            <em>{kettle.length}</em>
          </div>
          {kettle.length === 0 ? (
            <EmptyState
              icon={<ChefHat size={22} />}
              title="Kettle is quiet"
              copy="Accept a new order and the queue starts here."
            />
          ) : (
            kettle.map((order) => (
              <VendorOrderCard key={order.id} order={order} onAdvance={() => advance(order)} />
            ))
          )}
        </section>

        <section className="ops-board-col">
          <div className="ops-board-head">
            <span>
              <span className="ops-board-dot ops-board-dot--ready" aria-hidden="true" />
              Ready for pickup
            </span>
            <em>{ready.length}</em>
          </div>
          {ready.length === 0 ? (
            <EmptyState
              icon={<PackageCheck size={22} />}
              title="Nothing on the counter"
              copy="Packed orders wait here until a runner takes the slip."
            />
          ) : (
            ready.map((order) => (
              <VendorOrderCard key={order.id} order={order} onAdvance={() => advance(order)} />
            ))
          )}
        </section>
      </div>

      {delivered.length > 0 && (
        <section className="ops-panel ops-handovers">
          <div className="ops-panel-head">
            <div>
              <span className="ops-panel-kicker">Today</span>
              <h2>Recent handovers</h2>
            </div>
            <span className="ops-panel-side">
              <IndianRupee size={13} aria-hidden="true" /> {money(revenue)} collected
            </span>
          </div>
          <div className="ops-handover-list">
            {delivered.slice(0, 5).map((order) => (
              <div key={order.id} className="ops-handover-row">
                <span className="ops-handover-code">{order.id}</span>
                <span className="ops-handover-name">
                  {order.journey.passenger}
                  <small>
                    {journeySeat(order.journey)}
                  </small>
                </span>
                <span className="ops-handover-vendor">
                  {order.mode === 'train' ? <TrainFront size={13} /> : <MapPin size={13} />}
                  {order.mode === 'train' ? 'Aisle delivery' : order.stationName}
                </span>
                <span className={`ops-handover-status is-${statusMeta[order.status].tone}`}>
                  {statusMeta[order.status].short}
                </span>
                <strong>{money(order.total)}</strong>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function VendorOrderCard({ order, onAdvance }: { order: Order; onAdvance: () => void }) {
  const action =
    order.status === 'placed'
      ? { label: 'Accept order', next: 'accepted' as const }
      : order.status === 'accepted'
        ? { label: 'Start brewing', next: 'preparing' as const }
        : order.status === 'preparing'
          ? { label: 'Mark ready', next: 'ready' as const }
          : null

  return (
    <article className={`ops-order-card ops-order-card--${statusMeta[order.status].tone}`}>
      <div className="ops-order-top">
        <span className="ops-order-id">{order.id}</span>
        <span className="ops-order-age">{timeAgo(order.createdAt)}</span>
      </div>

      <ModeTag order={order} />

      <div className="ops-order-passenger">
        <strong>{order.journey.passenger}</strong>
        <span>
          {order.journey.seatPending
            ? order.journey.seatStatus ?? 'Seat pending'
            : `${order.journey.coach} · berth ${journeyBerth(order.journey)}`}
        </span>
        <span>PNR {order.pnr}</span>
      </div>

      <OrderItems order={order} />

      {order.note && <p className="ops-order-note">“{order.note}”</p>}

      <div className="ops-order-handover">
        {order.mode === 'train' ? <TrainFront size={13} aria-hidden="true" /> : <MapPin size={13} aria-hidden="true" />}
        <span>
          {order.mode === 'train'
            ? `Aisle run · ${
                order.journey.seatPending
                  ? order.journey.seatStatus ?? 'seat pending'
                  : `coach ${order.journey.coach}`
              } · ${order.partnerName ?? 'runner to be assigned'}`
            : `Platform ${order.platform} · ${order.stationTime} · meet at coach door`}
        </span>
      </div>

      <div className="ops-order-foot">
        <span className="ops-order-total">
          <small>{order.payment === 'upi' ? 'UPI' : 'Cash'} on delivery</small>
          <strong>{money(order.total)}</strong>
        </span>
        {action ? (
          <button className="ops-btn ops-btn--primary" onClick={onAdvance}>
            {action.label}
            <Check size={14} aria-hidden="true" />
          </button>
        ) : (
          <span className="ops-waiting">
            <span className="ops-online-dot" aria-hidden="true" />
            {order.partnerName ? `${order.partnerName} on the way` : 'Waiting for a runner'}
          </span>
        )}
      </div>
    </article>
  )
}
