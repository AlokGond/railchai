import type { ReactNode } from 'react'
import { MapPin, TrainFront } from 'lucide-react'
import { statusMeta } from '../../ops/data'
import { money } from '../../ops/format'
import type { Order, OrderStatus } from '../../ops/types'

export function StatusPill({ status }: { status: OrderStatus }) {
  const meta = statusMeta[status]
  return <span className={`ops-pill ops-pill--${meta.tone}`}>{meta.label}</span>
}

export function ModeTag({ order }: { order: Order }) {
  return (
    <span className={`ops-mode-tag ${order.mode === 'train' ? 'is-train' : 'is-station'}`}>
      {order.mode === 'train' ? <TrainFront size={12} aria-hidden="true" /> : <MapPin size={12} aria-hidden="true" />}
      {order.mode === 'train' ? 'Pantry run' : `${order.stationName} · PF ${order.platform}`}
    </span>
  )
}

export function OrderItems({ order }: { order: Order }) {
  return (
    <ul className="ops-items">
      {order.items.map((item) => (
        <li key={item.productId}>
          <span className="ops-items-qty">{item.qty}×</span>
          <span>{item.name}</span>
          <strong>{money(item.price * item.qty)}</strong>
        </li>
      ))}
    </ul>
  )
}

export function EmptyState({
  icon,
  title,
  copy,
}: {
  icon: ReactNode
  title: string
  copy: string
}) {
  return (
    <div className="ops-empty">
      <span className="ops-empty-icon">{icon}</span>
      <strong>{title}</strong>
      <p>{copy}</p>
    </div>
  )
}

export function Kpi({
  label,
  value,
  note,
  accent = false,
}: {
  label: string
  value: ReactNode
  note?: string
  accent?: boolean
}) {
  return (
    <div className={`ops-kpi ${accent ? 'is-accent' : ''}`}>
      <span className="ops-kpi-label">{label}</span>
      <strong className="ops-kpi-value">{value}</strong>
      {note && <span className="ops-kpi-note">{note}</span>}
    </div>
  )
}

export function OpsPanelHead({
  kicker,
  title,
  side,
}: {
  kicker?: string
  title: string
  side?: ReactNode
}) {
  return (
    <div className="ops-panel-head">
      <div>
        {kicker && <span className="ops-panel-kicker">{kicker}</span>}
        <h2>{title}</h2>
      </div>
      {side}
    </div>
  )
}
