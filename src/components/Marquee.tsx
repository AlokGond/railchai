type MarqueeProps = {
  items: string[]
  className?: string
  speed?: number
}

export function Marquee({ items, className = '', speed = 38 }: MarqueeProps) {
  const group = (prefix: string) => (
    <div className="marquee-group" key={prefix}>
      {items.map((item, i) => (
        <span className="marquee-item" key={`${prefix}-${item}-${i}`}>
          {item}
          <span className="marquee-star" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  )

  return (
    <div className={`marquee ${className}`.trim()} aria-hidden="true">
      <div className="marquee-track" style={{ animationDuration: `${speed}s` }}>
        {group('a')}
        {group('b')}
      </div>
    </div>
  )
}
