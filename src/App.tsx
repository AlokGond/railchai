import { useCallback, useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { products } from './data'
import type { Product } from './types'
import { Nav } from './components/Nav'
import { Marquee } from './components/Marquee'
import { Hero } from './components/Hero'
import { Menu } from './components/Menu'
import { Protocol } from './components/Protocol'
import { PnrSection } from './ops/PnrSection'
import { PnrFlow } from './components/PnrFlow'
import { OpsConsole } from './components/ops/OpsConsole'
import { RouteSection } from './components/RouteSection'
import { Story } from './components/Story'
import { Postcards } from './components/Postcards'
import { Testimonials } from './components/Testimonials'
import { Faq } from './components/Faq'
import { Footer } from './components/Footer'
import { CartDrawer } from './components/CartDrawer'
import { readMyOrderIds, useOrders } from './ops/store'
import type { Order, OpsRole } from './ops/types'

const STORAGE_KEY = 'railchai-tray-v1'

function loadTray(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const record = parsed as Record<string, unknown>
    const clean: Record<string, number> = {}
    products.forEach((product) => {
      const value = record[product.id]
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        clean[product.id] = Math.min(Math.floor(value), 20)
      }
    })
    return clean
  } catch {
    return {}
  }
}

const topTicker = [
  'Now brewing on the 05:40 to Pune',
  'PNR orders open · pantry car & platform stalls',
  'Track your tray to the berth',
  'Cutting chai ₹15',
  'Bun maska ₹20',
  'More ginger, fewer questions',
  'No cup reheated since 1952',
  'Chai, chai, garam chai',
]

const menuTicker = [
  'Kadak',
  'मसाला',
  'Elaichi',
  'कुल्हड़',
  'Sulaimani',
  'Vada pav',
  'Bun maska',
  'खारी',
  'Samosa',
  'Garam chai',
]

type OpsFocus = { role?: OpsRole; vendorId?: string }

export default function App() {
  const [tray, setTray] = useState<Record<string, number>>(loadTray)
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const toastTimer = useRef<number | null>(null)
  const [pnrOpen, setPnrOpen] = useState(false)
  const [startPnr, setStartPnr] = useState<string | undefined>(undefined)
  const [trackOrderId, setTrackOrderId] = useState<string | null>(null)
  const [opsOpen, setOpsOpen] = useState(false)
  const [opsFocus, setOpsFocus] = useState<OpsFocus>({})
  const [myOrderIds, setMyOrderIds] = useState<string[]>(readMyOrderIds)
  const orders = useOrders()

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tray))
    } catch {
      // The tray still works for this visit if storage is unavailable.
    }
  }, [tray])

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current)
    }
  }, [])

  const items = products
    .filter((product) => (tray[product.id] ?? 0) > 0)
    .map((product) => ({ product, qty: tray[product.id] }))

  const cartCount = items.reduce((sum, item) => sum + item.qty, 0)

  const latestOrder =
    myOrderIds
      .map((id) => orders.find((order) => order.id === id))
      .find((order): order is Order => Boolean(order)) ?? null

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const showToast = (message: string) => {
    setToast({ id: Date.now(), message })
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2800)
  }

  const addToCart = (product: Product) => {
    setTray((prev) => ({ ...prev, [product.id]: Math.min((prev[product.id] ?? 0) + 1, 20) }))
    showToast(`${product.name} added — the chaiwala is on it.`)
  }

  const changeQty = (id: string, delta: number) => {
    setTray((prev) => {
      const next = (prev[id] ?? 0) + delta
      if (next <= 0) {
        const copy = { ...prev }
        delete copy[id]
        return copy
      }
      return { ...prev, [id]: Math.min(next, 20) }
    })
  }

  const removeItem = (id: string) => {
    setTray((prev) => {
      const copy = { ...prev }
      delete copy[id]
      return copy
    })
  }

  const closeCart = useCallback(() => setCartOpen(false), [])

  const handleBrowse = () => {
    setCartOpen(false)
    window.setTimeout(() => scrollTo('menu'), 120)
  }

  const openPnr = (pnr?: string) => {
    setCartOpen(false)
    setOpsOpen(false)
    setTrackOrderId(null)
    setStartPnr(pnr)
    setPnrOpen(true)
  }

  const closePnr = useCallback(() => {
    setPnrOpen(false)
    setStartPnr(undefined)
    setTrackOrderId(null)
  }, [])

  const trackPnr = (id: string) => {
    setCartOpen(false)
    setStartPnr(undefined)
    setTrackOrderId(id)
    setPnrOpen(true)
  }

  const openOps = (focus?: OpsFocus) => {
    setPnrOpen(false)
    setCartOpen(false)
    setStartPnr(undefined)
    setTrackOrderId(null)
    setOpsFocus(focus ?? {})
    setOpsOpen(true)
  }

  const closeOps = useCallback(() => setOpsOpen(false), [])

  const handlePlaced = (order: Order) => {
    setMyOrderIds((previous) => [order.id, ...previous.filter((id) => id !== order.id)])
  }

  const handleStartPnr = (pnr: string) => openPnr(pnr)

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">
        Skip to the chai
      </a>
      <div className="grain" aria-hidden="true" />

      <div className="topline">
        <Marquee items={topTicker} speed={44} />
      </div>

      <Nav
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
        onPnr={() => openPnr()}
        onOps={() => openOps()}
      />

      <main id="main">
        <Hero onOrder={() => openPnr()} onStory={() => scrollTo('story')} />

        <div className="marquee-band">
          <Marquee items={menuTicker} speed={52} />
        </div>

        <Menu onAdd={addToCart} />
        <Protocol />
        <PnrSection
          onStart={handleStartPnr}
          onTrack={trackPnr}
          onOpenOps={() => openOps()}
          activeOrder={latestOrder}
        />
        <RouteSection onAdd={addToCart} />
        <Story />
        <Postcards />
        <Testimonials />
        <Faq />
      </main>

      <Footer onPnr={() => openPnr()} onOps={() => openOps()} />

      <CartDrawer
        open={cartOpen}
        items={items}
        onClose={closeCart}
        onQty={changeQty}
        onRemove={removeItem}
        onClear={() => setTray({})}
        onBrowse={handleBrowse}
      />

      {pnrOpen && (
        <PnrFlow
          initialPnr={startPnr}
          trackOrderId={trackOrderId}
          onClose={closePnr}
          onPlaced={handlePlaced}
          onOpenOps={openOps}
        />
      )}

      {opsOpen && (
        <OpsConsole
          initialRole={opsFocus.role}
          initialVendorId={opsFocus.vendorId}
          onClose={closeOps}
        />
      )}

      {toast && !cartOpen && !pnrOpen && !opsOpen && (
        <div className="toast" role="status" key={toast.id}>
          <span className="toast-icon" aria-hidden="true">
            <Check size={14} />
          </span>
          {toast.message}
        </div>
      )}
    </div>
  )
}
