import { useEffect, useState } from 'react'
import { Menu, ShieldCheck, ShoppingBag, Ticket, X } from 'lucide-react'
import { BrandMark } from './BrandMark'

const links = [
  { href: '#menu', label: 'Menu', no: '01' },
  { href: '#pnr', label: 'PNR desk', no: '02' },
  { href: '#route', label: 'The route', no: '03' },
  { href: '#story', label: 'Our story', no: '04' },
  { href: '#questions', label: 'Questions', no: '05' },
]

type NavProps = {
  cartCount: number
  onCartOpen: () => void
  onPnr: () => void
  onOps: () => void
}

export function Nav({ cartCount, onCartOpen, onPnr, onOps }: NavProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container nav-inner">
        <a href="#top" className="brand" aria-label="RailChai — back to top" onClick={() => setMobileOpen(false)}>
          <BrandMark className="brand-mark" />
          <span className="brand-text">
            <span className="brand-name">RailChai</span>
            <span className="brand-sub">Est. 1952 · Bombay</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="btn-cart"
            onClick={onCartOpen}
            aria-label={`Open chai tray, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          >
            <ShoppingBag size={17} strokeWidth={2.2} aria-hidden="true" />
            <span className="nav-cart-label">Order chai</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          <button
            className="nav-burger"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <div className="container">
            <nav aria-label="Mobile navigation">
              {links.map((link) => (
                <a key={link.href} href={link.href} className="mobile-link" onClick={() => setMobileOpen(false)}>
                  <span className="mobile-link-no">{link.no}</span>
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mobile-menu-bottom">
              <button
                className="btn btn-primary btn-wide"
                onClick={() => {
                  setMobileOpen(false)
                  onPnr()
                }}
              >
                <Ticket size={18} aria-hidden="true" />
                Order with your PNR
              </button>
              <div className="mobile-menu-alt">
                <button
                  onClick={() => {
                    setMobileOpen(false)
                    onCartOpen()
                  }}
                >
                  <ShoppingBag size={15} aria-hidden="true" />
                  Chai tray{cartCount > 0 ? ` (${cartCount})` : ''}
                </button>
                <button
                  onClick={() => {
                    setMobileOpen(false)
                    onOps()
                  }}
                >
                  <ShieldCheck size={15} aria-hidden="true" />
                  Crew console
                </button>
              </div>
              <p className="mobile-menu-foot">0512 · Mumbai CSMT → Pune · On time (mostly)</p>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
