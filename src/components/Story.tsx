import { Reveal } from './Reveal'

function KettlePoster() {
  return (
    <div className="story-poster">
      <div className="poster-top">
        <span>Pantry Car No. 7</span>
        <span>Bombay · 1952</span>
      </div>

      <div className="poster-arch">
        <svg viewBox="0 0 400 480" role="img" aria-label="Illustration of Kaka's brass kettle on a railway platform">
          <defs>
            <linearGradient id="posterSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4E4C8" />
              <stop offset="100%" stopColor="#EAD3AE" />
            </linearGradient>
          </defs>

          <rect width="400" height="480" fill="url(#posterSky)" />
          <circle cx="200" cy="208" r="132" fill="#E6AE52" />
          <circle cx="200" cy="208" r="118" fill="none" stroke="#2B2118" strokeWidth="1" strokeDasharray="2 7" opacity="0.5" />

          <g stroke="#2B2118" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.65">
            <path d="M42 120 q9 -9 18 0 q9 -9 18 0" />
            <path d="M320 96 q7 -7 14 0 q7 -7 14 0" />
          </g>

          <path d="M0 300 C56 272 102 286 148 306 C206 330 252 300 302 310 C342 318 376 308 400 296 L400 480 L0 480Z" fill="#B95232" />
          <path d="M0 334 C60 310 110 322 158 340 C220 362 270 336 320 344 C352 350 380 344 400 336 L400 480 L0 480Z" fill="#7B3426" />
          <path d="M0 400 H400 V480 H0Z" fill="#3A2A1F" />
          <g stroke="#F4E4C8" strokeWidth="2" opacity="0.5">
            <path d="M0 424 H400" />
            <path d="M0 452 H400" />
          </g>
          <g stroke="#F4E4C8" strokeWidth="5" opacity="0.35">
            <path d="M40 418 l-8 26 M112 418 l-8 26 M184 418 l-8 26 M256 418 l-8 26 M328 418 l-8 26 M392 418 l-8 26" />
          </g>

          <g transform="translate(56 268)" fill="#2B2118" opacity="0.85">
            <rect x="0" y="0" width="26" height="14" rx="2" />
            <rect x="28" y="2" width="20" height="12" rx="2" />
            <rect x="50" y="2" width="20" height="12" rx="2" />
            <rect x="4" y="-7" width="6" height="7" />
            <circle cx="8" cy="16" r="2.6" />
            <circle cx="22" cy="16" r="2.6" />
            <circle cx="34" cy="16" r="2.6" />
            <circle cx="48" cy="16" r="2.6" />
            <circle cx="62" cy="16" r="2.6" />
            <circle cx="8" cy="-14" r="4" opacity="0.25" />
            <circle cx="0" cy="-22" r="6" opacity="0.18" />
          </g>

          <g className="poster-steam" fill="none" stroke="#F4E4C8" strokeWidth="4" strokeLinecap="round" opacity="0.85">
            <path d="M96 214 C82 194 104 180 92 160 C82 142 98 128 92 110" />
            <path d="M112 200 C104 184 122 174 114 158 C106 140 120 130 114 114" />
            <path d="M78 204 C68 188 84 174 76 158 C68 140 82 130 76 116" />
          </g>

          <g fill="#22382D">
            <path d="M128 274 C102 262 90 234 94 206 L116 202 C114 228 130 244 152 256 Z" />
            <path d="M126 300 C124 270 140 250 174 244 H228 C262 250 278 270 276 300 C274 348 246 372 202 372 C158 372 128 348 126 300 Z" />
            <ellipse cx="202" cy="244" rx="54" ry="11" />
            <circle cx="202" cy="230" r="8" />
            <path d="M258 268 C306 256 322 296 308 326 C300 344 284 352 268 350" fill="none" stroke="#22382D" strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="202" cy="370" rx="66" ry="10" opacity="0.9" />
          </g>

          <g stroke="#F4E4C8" strokeWidth="1.6" opacity="0.35" fill="none">
            <path d="M146 276 C170 264 236 264 258 278" />
            <path d="M140 294 C170 282 236 282 262 296" />
          </g>

          <text
            x="202"
            y="326"
            textAnchor="middle"
            fill="#F4E4C8"
            fontFamily="'Tiro Devanagari Hindi', serif"
            fontSize="48"
            opacity="0.95"
          >
            चाय
          </text>

          <path d="M202 384 c18 0 32 6 32 12 h-64 c0 -6 14 -12 32 -12Z" fill="#F4E4C8" opacity="0.55" />

          <g fill="#22382D" opacity="0.8">
            <path d="M0 480 L0 438 C28 430 52 440 68 458 C76 468 82 474 86 480Z" />
            <path d="M400 480 L400 442 C372 436 350 446 336 462 C328 472 324 476 322 480Z" />
          </g>
        </svg>
      </div>

      <div className="poster-bottom">
        <span className="poster-title">Kaka&rsquo;s Kettle</span>
        <span className="poster-sub">Still on the boil</span>
      </div>

      <div className="poster-badge" aria-hidden="true">
        <span>Still</span>
        <strong>Hot</strong>
      </div>
    </div>
  )
}

export function Story() {
  return (
    <section className="section story-section" id="story">
      <div className="container">
        <div className="story-grid">
          <Reveal className="story-visual">
            <KettlePoster />
            <div className="story-ticket">
              <span className="story-ticket-kicker">The brass dabba</span>
              <strong>Batch No. 74</strong>
              <p>Same masala. Same stone chakki. Same stubbornness.</p>
              <span className="story-ticket-code">RC / 1952 / BOM</span>
            </div>
          </Reveal>

          <Reveal delay={120} className="story-copy">
            <p className="section-label">
              <span>04</span>
              The people
            </p>
            <h2 className="section-title">
              The kettle has been on
              <br />
              <em>since 1952.</em>
            </h2>

            <p className="story-lede">
              Ramakant &ldquo;Kaka&rdquo; Joshi started as a pantry steward on the Bombay–Poona mail. In 1952,
              he missed his own stop because he was busy pouring a cutting chai for a crying bridegroom.
              The couple named their first child after him. The rest is railway folklore.
            </p>
            <p>
              Three generations later, the family still rides the same line. The masala is still ground on a
              stone chakki, the kettle is still brass, and a cutting is still ₹15. Some things are not left
              behind on the platform.
            </p>

            <blockquote className="story-quote">
              <span className="story-quote-mark" aria-hidden="true">
                &ldquo;
              </span>
              Chai is not a product. It is six minutes of permission to do nothing.
              <cite>— Kaka, 1987</cite>
            </blockquote>

            <p className="story-sign">— The Joshi family, Coach C since 1952</p>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <div className="story-stats">
            <div className="story-stat">
              <span className="story-stat-value">4.2M</span>
              <span className="story-stat-label">Cups poured</span>
            </div>
            <div className="story-stat">
              <span className="story-stat-value">68</span>
              <span className="story-stat-label">Chaiwalas on the line</span>
            </div>
            <div className="story-stat">
              <span className="story-stat-value">26</span>
              <span className="story-stat-label">Stations & counting</span>
            </div>
            <div className="story-stat">
              <span className="story-stat-value">0</span>
              <span className="story-stat-label">Cups reheated. Ever.</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
