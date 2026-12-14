import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  ChefHat,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  TrainFront,
  X,
} from 'lucide-react'
import { partners } from '../../ops/data'
import { resetDemoOrders, useBackendStatus, useOrders } from '../../ops/store'
import type { OpsRole } from '../../ops/types'
import { AdminView } from './AdminView'
import { DeliveryView } from './DeliveryView'
import { VendorView } from './VendorView'

type OpsConsoleProps = {
  initialRole?: OpsRole
  initialVendorId?: string
  onClose: () => void
}

export function OpsConsole({ initialRole, initialVendorId, onClose }: OpsConsoleProps) {
  const orders = useOrders()
  const cloud = useBackendStatus()
  const [role, setRole] = useState<OpsRole | null>(initialRole ?? null)
  const [vendorId, setVendorId] = useState(initialVendorId ?? 'v-pantry')
  const [partnerId, setPartnerId] = useState(partners[0].id)
  const closeRef = useRef<HTMLButtonElement>(null)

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

  const openOrders = orders.filter((order) =>
    ['placed', 'accepted', 'preparing', 'ready', 'picked_up'].includes(order.status),
  ).length
  const newOrders = orders.filter((order) => order.status === 'placed').length
  const readyOrders = orders.filter((order) => order.status === 'ready').length

  return (
    <div className="ops-shell" role="dialog" aria-modal="true" aria-label="RailChai crew and admin console">
      <header className="ops-top">
        <div className="ops-top-brand">
          <span className="ops-logo" aria-hidden="true">
            RC
          </span>
          <div>
            <strong>RailChai Ops</strong>
            <span>
              Crew console · live PNR + {cloud.enabled ? 'cloud orders' : 'demo manifest'}
            </span>
          </div>
        </div>
        <div className="ops-top-right">
          <span className="ops-train-chip">
            <TrainFront size={14} aria-hidden="true" />
            Live PNR + demo
            <em>{cloud.enabled ? 'Supabase' : 'Local till'}</em>
          </span>
          <span className="ops-demo-chip" title={cloud.error}>
            {cloud.enabled
              ? cloud.status === 'online'
                ? 'Cloud synced'
                : cloud.status === 'connecting'
                  ? 'Connecting…'
                  : 'Sync retry'
              : 'Demo mode'}
          </span>
          <button ref={closeRef} className="ops-close" onClick={onClose} aria-label="Close crew console">
            <X size={20} />
          </button>
        </div>
      </header>

      {role === null ? (
        <div className="ops-landing">
          <div className="ops-landing-inner">
            <div className="ops-landing-copy">
              <p className="ops-kicker ops-kicker--light">RailChai operations · shift board</p>
              <h1>
                Who&rsquo;s
                <br />
                <em>on shift?</em>
              </h1>
              <p>
                Three consoles, one kettle. Place a PNR order from the site, then walk it through the
                pantry, the platform stall and the last mile.
              </p>

              <div className="ops-landing-meta">
                <strong>{openOrders} open slips</strong>
                <span>{newOrders} new · {readyOrders} packed · 4 runners on shift</span>
              </div>

              <div className="ops-landing-note">
                <ShieldCheck size={16} aria-hidden="true" />
                <p>
                  {cloud.enabled
                    ? 'Shared cloud shift. Orders sync through Supabase across devices and tabs in real time. Use '
                    : 'Single-browser demo. Orders are stored locally and stay in sync across tabs. Use '}
                  <strong>Reset demo data</strong> in the admin console to start the shift fresh.
                </p>
              </div>
            </div>

            <div className="ops-role-grid">
              <button className="ops-role-card" onClick={() => setRole('admin')}>
                <span className="ops-role-top">
                  <span className="ops-role-icon">
                    <LayoutDashboard size={21} aria-hidden="true" />
                  </span>
                  <span className="ops-role-no">01</span>
                </span>
                <span className="ops-role-kicker">Control room</span>
                <h2>Admin</h2>
                <p>Watch every slip, vendor queue, runner and rupee across every run.</p>
                <span className="ops-role-stat">{openOrders} open orders</span>
                <span className="ops-role-cta">
                  Enter console
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </button>

              <button className="ops-role-card" onClick={() => setRole('vendor')}>
                <span className="ops-role-top">
                  <span className="ops-role-icon">
                    <ChefHat size={21} aria-hidden="true" />
                  </span>
                  <span className="ops-role-no">02</span>
                </span>
                <span className="ops-role-kicker">Pantry & platform stalls</span>
                <h2>Vendor</h2>
                <p>Accept orders, start the kettle, and pack trays for the runner.</p>
                <span className="ops-role-stat">{newOrders} waiting for a yes</span>
                <span className="ops-role-cta">
                  Enter console
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </button>

              <button className="ops-role-card" onClick={() => setRole('delivery')}>
                <span className="ops-role-top">
                  <span className="ops-role-icon">
                    <Bike size={21} aria-hidden="true" />
                  </span>
                  <span className="ops-role-no">03</span>
                </span>
                <span className="ops-role-kicker">Last mile</span>
                <h2>Delivery</h2>
                <p>Pick up packed trays, find the berth, and close with the OTP.</p>
                <span className="ops-role-stat">{readyOrders} ready for pickup</span>
                <span className="ops-role-cta">
                  Enter console
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </button>
            </div>

            <p className="ops-landing-foot">
              Demo till · live PNR data via ConfirmTkt · no payments taken.
            </p>
          </div>
        </div>
      ) : (
        <div className="ops-frame">
          <aside className="ops-side">
            <div className="ops-side-head">
              <span>Shift board</span>
              <em>OPS</em>
            </div>
            <nav className="ops-nav" aria-label="Switch console">
              <button
                type="button"
                className={role === 'admin' ? 'is-active' : ''}
                onClick={() => setRole('admin')}
                aria-current={role === 'admin' ? 'page' : undefined}
              >
                <LayoutDashboard size={17} aria-hidden="true" />
                <span>
                  Admin
                  <small>Control room</small>
                </span>
                <em>{openOrders}</em>
              </button>
              <button
                type="button"
                className={role === 'vendor' ? 'is-active' : ''}
                onClick={() => setRole('vendor')}
                aria-current={role === 'vendor' ? 'page' : undefined}
              >
                <ChefHat size={17} aria-hidden="true" />
                <span>
                  Vendor
                  <small>Pantry & stalls</small>
                </span>
                <em>{newOrders}</em>
              </button>
              <button
                type="button"
                className={role === 'delivery' ? 'is-active' : ''}
                onClick={() => setRole('delivery')}
                aria-current={role === 'delivery' ? 'page' : undefined}
              >
                <Bike size={17} aria-hidden="true" />
                <span>
                  Delivery
                  <small>Runner board</small>
                </span>
                <em>{readyOrders}</em>
              </button>
            </nav>

            <div className="ops-side-note">
              <ShieldCheck size={15} aria-hidden="true" />
              <p>Demo console. Orders persist in this browser and sync across tabs.</p>
            </div>

            <div className="ops-side-foot">
              <button type="button" onClick={() => setRole(null)}>
                <ArrowLeft size={15} aria-hidden="true" />
                Switch role
              </button>
              <button type="button" onClick={onClose}>
                <LogOut size={15} aria-hidden="true" />
                Exit console
              </button>
            </div>
          </aside>

          <main className="ops-main">
            {role === 'admin' && <AdminView orders={orders} onReset={resetDemoOrders} />}
            {role === 'vendor' && <VendorView orders={orders} vendorId={vendorId} onVendor={setVendorId} />}
            {role === 'delivery' && (
              <DeliveryView orders={orders} partnerId={partnerId} onPartner={setPartnerId} />
            )}
          </main>
        </div>
      )}
    </div>
  )
}
