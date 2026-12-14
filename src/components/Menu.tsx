import { useRef, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { products } from '../data'
import type { Category, Product } from '../types'
import { Reveal } from './Reveal'

type Filter = 'all' | Category

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'chai', label: 'Chai' },
  { id: 'snacks', label: 'Platform snacks' },
  { id: 'specials', label: 'House specials' },
]

type MenuProps = {
  onAdd: (product: Product) => void
}

function SpiceMeter({ level }: { level: 1 | 2 | 3 }) {
  const labels = { 1: 'Mild', 2: 'Warm', 3: 'Fiery' }
  return (
    <span className="spice" aria-label={`Spice level: ${labels[level]} (${level} of 3)`} title={`${labels[level]} · ${level}/3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`spice-dot ${i <= level ? 'is-on' : ''}`} />
      ))}
    </span>
  )
}

export function Menu({ onAdd }: MenuProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const timer = useRef<number | null>(null)

  const shown = filter === 'all' ? products : products.filter((p) => p.category === filter)
  const countFor = (id: Filter) => (id === 'all' ? products.length : products.filter((p) => p.category === id).length)

  const handleAdd = (product: Product) => {
    onAdd(product)
    setJustAdded(product.id)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setJustAdded(null), 1400)
  }

  return (
    <section className="section menu-section" id="menu">
      <div className="container">
        <div className="section-head">
          <Reveal>
            <p className="section-label">
              <span>01</span>
              The ritual board
            </p>
            <h2 className="section-title">
              What&rsquo;s brewing
              <br />
              <em>today</em>
            </h2>
          </Reveal>

          <Reveal delay={120} className="section-head-side">
            <p className="section-lede">
              Everything is made to order. The chai is boiled, not microwaved; the vada pav is fried when
              you press add. Prices are per cup, not per regret.
            </p>
            <div className="pantry-note">
              <div className="pantry-note-top">
                <span className="live-dot" aria-hidden="true" />
                Pantry open · Coach C, Bay 4
              </div>
              <p>Brewing until 23:00. Cash, UPI, or a warm smile.</p>
              <span className="pantry-note-stamp">Today&rsquo;s pot</span>
            </div>
          </Reveal>
        </div>

        <div className="menu-toolbar">
          <div className="filter-row" role="group" aria-label="Filter the menu">
            {filters.map((f) => (
              <button
                key={f.id}
                className={`filter-btn ${filter === f.id ? 'is-active' : ''}`}
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
              >
                {f.label}
                <span className="filter-count">{countFor(f.id)}</span>
              </button>
            ))}
          </div>
          <div className="heat-legend">
            <span className="heat-legend-label">Heat</span>
            <span className="heat-pip is-hot" /> mild
            <span className="heat-pip is-hot" /> warm
            <span className="heat-pip is-hot" /> fiery
          </div>
        </div>

        <div className="menu-grid" key={filter}>
          {shown.map((product, index) => (
            <Reveal key={product.id} delay={Math.min(index, 6) * 55} className="menu-reveal">
              <article className={`dish-card ${product.category === 'specials' ? 'dish-card--special' : ''}`}>
                <div className="dish-top">
                  <span className="dish-no">No. {product.no}</span>
                  {product.badge && <span className="dish-badge">{product.badge}</span>}
                </div>

                <div className="dish-head">
                  <h3 className="dish-name">{product.name}</h3>
                  {product.hindi && <span className="dish-hindi">{product.hindi}</span>}
                </div>

                <p className="dish-desc">{product.desc}</p>

                <div className="dish-tags">
                  {product.tags.map((tag) => (
                    <span className="dish-tag" key={tag}>
                      {tag}
                    </span>
                  ))}
                  {product.spice && <SpiceMeter level={product.spice} />}
                </div>

                <div className="dish-foot">
                  <p className="dish-price">
                    <span className="rupee">₹</span>
                    {product.price}
                  </p>
                  <button
                    className={`dish-add ${justAdded === product.id ? 'is-added' : ''}`}
                    onClick={() => handleAdd(product)}
                    aria-label={`Add ${product.name} to your tray`}
                  >
                    {justAdded === product.id ? <Check size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
                    <span>{justAdded === product.id ? 'Added' : 'Add'}</span>
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
