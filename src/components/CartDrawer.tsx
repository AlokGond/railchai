import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Minus, Plus, ShoppingBag, TrainFront, X } from 'lucide-react'
import type { CartItem } from '../types'
import { LiveRound } from './LiveRound'

type PlacedOrder = {
  id: string
  items: CartItem[]
  total: number
  coach: string
  berth: string
  name: string
  note: string
}

type CartDrawerProps = {
  open: boolean
  items: CartItem[]
  onClose: () => void
  onQty: (id: string, delta: number) => void
  onRemove: (id: string) => void
  onClear: () => void
  onBrowse: () => void
}

const coaches = ['C1', 'C2', 'B1', 'B2', 'D1', 'D2']
const berths = ['Lower', 'Middle', 'Upper', 'Side lower', 'Side upper']

function EmptyCup() {
  return (
    <div className="empty-cup" aria-hidden="true">
      <span className="empty-steam" />
      <svg viewBox="0 0 120 130">
        <ellipse cx="60" cy="116" rx="42" ry="7" fill="#2B2118" opacity="0.12" />
        <path
          d="M28 44 h58 l-5 59 a9 9 0 0 1-9 8 H42 a9 9 0 0 1-9-8Z"
          fill="none"
          stroke="#2B2118"
          strokeWidth="2.2"
        />
        <path d="M32 62 h49 l-3 39 a7 7 0 0 1-7 6.4H42a7 7 0 0 1-7-6.4Z" fill="#C45535" opacity="0.35" />
        <path d="M37 74 c10 5 30 5 40 0" fill="none" stroke="#C45535" strokeWidth="2" opacity="0.6" />
        <path d="M86 52 c10 2 12 11 6 16" fill="none" stroke="#2B2118" strokeWidth="2.2" />
      </svg>
    </div>
  )
}

export function CartDrawer({ open, items, onClose, onQty, onRemove, onClear, onBrowse }: CartDrawerProps) {
  const [coach, setCoach] = useState('C1')
  const [berth, setBerth] = useState('Lower')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [order, setOrder] = useState<PlacedOrder | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const count = items.reduce((sum, item) => sum + item.qty, 0)
  const total = items.reduce((sum, item) => sum + item.product.price * item.qty, 0)

  useEffect(() => {
    if (!open) return
    setOrder(null)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  const handlePlace = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (items.length === 0) return
    const snapshot = items.map((item) => ({ ...item }))
    setOrder({
      id: `RC-${Math.floor(1000 + Math.random() * 9000)}`,
      items: snapshot,
      total,
      coach,
      berth,
      name: name.trim(),
      note: note.trim(),
    })
    onClear()
  }

  const handleDone = () => {
    setOrder(null)
    setNote('')
    onBrowse()
  }

  const handleBrowse = () => {
    onBrowse()
  }

  return (
    <>
      <button className="drawer-backdrop" onClick={onClose} aria-label="Close your chai tray" />
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your chai tray">
        <div className="cart-head">
          <div>
            <p className="cart-kicker">Coach C · Pantry car no. 7</p>
            <h2 className="cart-title">
              Your tray
              {count > 0 && <span className="cart-title-count">{count}</span>}
            </h2>
          </div>
          <button ref={closeRef} className="cart-close" onClick={onClose} aria-label="Close tray">
            <X size={21} />
          </button>
        </div>

        {order ? (
          <div className="cart-body cart-body--order">
            <div className="order-stamp" aria-hidden="true">
              Order
              <strong>Placed</strong>
              Garam
            </div>
            <div className="order-ticket">
              <div className="order-ticket-top">
                <span>RailChai · pantry receipt</span>
                <span>{order.id}</span>
              </div>
              <h3>Chai is coming.</h3>
              <p className="order-lede">
                Sit tight, look out the window. A chaiwala is on the next pantry round with your tray.
              </p>

              <div className="order-grid">
                <div>
                  <small>Coach</small>
                  <strong>{order.coach}</strong>
                </div>
                <div>
                  <small>Berth</small>
                  <strong>{order.berth}</strong>
                </div>
                <div>
                  <small>Items</small>
                  <strong>{order.items.reduce((sum, item) => sum + item.qty, 0)}</strong>
                </div>
              </div>

              <p className="order-for">
                For <strong>{order.name || 'the passenger by the window'}</strong>
              </p>

              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.product.id}>
                    <span>
                      {item.qty} × {item.product.name}
                    </span>
                    <span>₹{item.product.price * item.qty}</span>
                  </li>
                ))}
              </ul>

              {order.note && <p className="order-note">Note for the chaiwala: “{order.note}”</p>}

              <div className="order-total">
                <span>Total · pay on delivery</span>
                <strong>₹{order.total}</strong>
              </div>
              <div className="order-barcode" aria-hidden="true" />
              <p className="order-foot">Order no. {order.id} · Pantry Car 7 · 0512 CSMT → Pune</p>
            </div>

            <button className="btn btn-primary btn-wide" onClick={handleDone}>
              Back to the menu
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className="order-hint">Keep this order number handy — or just look thirsty at the aisle.</p>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-body cart-empty">
            <EmptyCup />
            <h3>The tray is empty.</h3>
            <p>The kettle, however, is not. Pick a cup and we&rsquo;ll bring it to your berth.</p>
            <button className="btn btn-primary" onClick={handleBrowse}>
              <ShoppingBag size={17} aria-hidden="true" />
              See the menu
            </button>
            <span className="cart-empty-foot">Coach C · Bay 4 · brewing until 23:00</span>
          </div>
        ) : (
          <>
            <div className="cart-body">
              <ul className="cart-lines">
                {items.map((item) => (
                  <li className="cart-line" key={item.product.id}>
                    <div className="cart-line-head">
                      <div>
                        <h3>{item.product.name}</h3>
                        <p>
                          ₹{item.product.price} each{item.product.hindi ? ` · ${item.product.hindi}` : ''}
                        </p>
                      </div>
                      <button
                        className="cart-remove"
                        onClick={() => onRemove(item.product.id)}
                        aria-label={`Remove ${item.product.name} from tray`}
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <div className="cart-line-foot">
                      <div className="qty" aria-label={`Quantity for ${item.product.name}`}>
                        <button
                          onClick={() => onQty(item.product.id, -1)}
                          aria-label={`One less ${item.product.name}`}
                        >
                          <Minus size={14} />
                        </button>
                        <span aria-live="polite">{item.qty}</span>
                        <button
                          onClick={() => onQty(item.product.id, 1)}
                          aria-label={`One more ${item.product.name}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="cart-line-price">₹{item.product.price * item.qty}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <form className="checkout" id="checkout-form" onSubmit={handlePlace}>
                <div className="checkout-head">
                  <span className="checkout-title">Seat delivery</span>
                  <LiveRound label="Pantry round" />
                </div>

                <div className="train-pill">
                  <TrainFront size={16} aria-hidden="true" />
                  <span>
                    <strong>0512</strong> · CSMT → Pune
                  </span>
                  <span className="train-pill-status">On time</span>
                </div>

                <div className="field-grid">
                  <label className="field">
                    <span>Coach</span>
                    <select value={coach} onChange={(e) => setCoach(e.target.value)}>
                      {coaches.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Berth</span>
                    <select value={berth} onChange={(e) => setBerth(e.target.value)}>
                      {berths.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="field">
                  <span>Name on the tray</span>
                  <input
                    type="text"
                    placeholder="Optional — e.g. Meera"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={40}
                  />
                </label>

                <label className="field">
                  <span>Note for the chaiwala</span>
                  <input
                    type="text"
                    placeholder="Kam cheeni, extra ginger…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={80}
                  />
                </label>
              </form>

              <div className="cart-bill">
                <div>
                  <span>Subtotal</span>
                  <span>₹{total}</span>
                </div>
                <div>
                  <span>Pantry delivery</span>
                  <span>On the house</span>
                </div>
                <div className="cart-bill-total">
                  <span>Total</span>
                  <strong>₹{total}</strong>
                </div>
              </div>
            </div>

            <div className="cart-foot">
              <div className="cart-foot-total">
                <span>Pay on delivery</span>
                <strong>₹{total}</strong>
              </div>
              <button type="submit" form="checkout-form" className="btn btn-primary btn-wide">
                Place order
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <p className="cart-foot-note">Cash or UPI. Kettle goes on the next round.</p>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
