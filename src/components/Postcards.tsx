import { Reveal } from './Reveal'

type Variant = 'sunrise' | 'monsoon' | 'night'

const postcards: { variant: Variant; title: string; message: string; code: string }[] = [
  {
    variant: 'sunrise',
    title: 'Sahyadri, 07:10',
    message: 'Wish you were here. Actually no — there’s only one window seat.',
    code: 'Postcard 01',
  },
  {
    variant: 'monsoon',
    title: 'Monsoon, 18:45',
    message: 'The tracks are flooded. The chai is not. Priorities, people.',
    code: 'Postcard 02',
  },
  {
    variant: 'night',
    title: 'Night run, 23:20',
    message: 'Somewhere past Kalyan, the kettle sings to the sleeper coach.',
    code: 'Postcard 03',
  },
]

function PostcardArt({ variant }: { variant: Variant }) {
  if (variant === 'sunrise') {
    return (
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sunrise over layered Sahyadri hills">
        <defs>
          <linearGradient id="pcSkyA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F6DCA8" />
            <stop offset="100%" stopColor="#E59A66" />
          </linearGradient>
        </defs>
        <rect width="400" height="260" fill="url(#pcSkyA)" />
        <circle cx="305" cy="78" r="42" fill="#F8E4A9" />
        <circle cx="305" cy="78" r="54" fill="none" stroke="#F8E4A9" strokeWidth="1" opacity="0.5" />
        <g stroke="#4B3527" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6">
          <path d="M74 72 q7 -7 14 0 q7 -7 14 0" />
          <path d="M112 96 q5 -5 10 0 q5 -5 10 0" />
        </g>
        <path d="M0 168 L68 118 L128 154 L196 108 L264 152 L330 122 L400 160 L400 260 L0 260Z" fill="#A3AE8F" />
        <path d="M0 192 L74 152 L146 184 L222 144 L296 184 L362 154 L400 174 L400 260 L0 260Z" fill="#758A6C" />
        <path d="M0 218 C74 198 142 210 226 200 C300 192 354 202 400 196 L400 260 L0 260Z" fill="#45604C" />
        <path d="M0 236 C92 226 172 240 260 228 C326 220 372 228 400 224 L400 260 L0 260Z" fill="#C99A4D" />
        <g stroke="#A57530" strokeWidth="2" opacity="0.4">
          <path d="M0 246 C110 238 220 250 400 238" />
        </g>
        <g transform="translate(238 204) scale(0.82)" fill="#2B2118">
          <rect x="0" y="0" width="22" height="12" rx="2" />
          <rect x="24" y="2" width="17" height="10" rx="2" />
          <rect x="43" y="2" width="17" height="10" rx="2" />
          <rect x="3" y="-6" width="5" height="6" />
          <circle cx="6" cy="14" r="2.2" />
          <circle cx="17" cy="14" r="2.2" />
          <circle cx="28" cy="14" r="2.2" />
          <circle cx="40" cy="14" r="2.2" />
          <circle cx="52" cy="14" r="2.2" />
          <circle cx="5" cy="-12" r="4" opacity="0.25" />
        </g>
      </svg>
    )
  }

  if (variant === 'monsoon') {
    return (
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A rainy railway platform in the monsoon">
        <defs>
          <linearGradient id="pcSkyB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9AAEA4" />
            <stop offset="100%" stopColor="#C8CFB9" />
          </linearGradient>
        </defs>
        <rect width="400" height="260" fill="url(#pcSkyB)" />
        <g fill="#7C9187" opacity="0.8">
          <ellipse cx="90" cy="54" rx="74" ry="22" />
          <ellipse cx="310" cy="42" rx="86" ry="20" />
          <ellipse cx="210" cy="70" rx="60" ry="16" opacity="0.6" />
        </g>
        <g stroke="#EDF2E6" strokeWidth="1.4" opacity="0.55">
          <path d="M32 90 l-10 26 M76 80 l-10 26 M124 94 l-10 26 M170 78 l-10 26 M218 92 l-10 26 M266 80 l-10 26 M314 96 l-10 26 M362 82 l-10 26" />
          <path d="M54 124 l-10 26 M104 118 l-10 26 M152 130 l-10 26 M204 112 l-10 26 M252 128 l-10 26 M300 116 l-10 26 M348 132 l-10 26" opacity="0.7" />
        </g>
        <path d="M0 208 C88 196 152 206 230 198 C306 190 356 200 400 194 L400 260 L0 260Z" fill="#3F5648" />
        <g fill="#2B3B30">
          <rect x="38" y="148" width="6" height="82" />
          <rect x="38" y="148" width="150" height="5" />
          <rect x="124" y="153" width="58" height="4" />
          <rect x="188" y="148" width="5" height="82" />
          <rect x="252" y="130" width="5" height="100" />
          <rect x="252" y="130" width="120" height="4" />
          <rect x="366" y="130" width="5" height="100" />
        </g>
        <g stroke="#E8EDE0" strokeWidth="2" opacity="0.55">
          <path d="M70 170 v34 M108 170 v20 M70 186 h38" />
          <path d="M280 152 v28 M316 152 v20 M280 166 h36" />
        </g>
        <g fill="#DDE5D7" opacity="0.5">
          <path d="M0 238 C50 228 92 240 140 238 C196 236 236 246 300 240 C344 236 378 240 400 238 L400 260 L0 260Z" />
        </g>
        <g transform="translate(142 196)" fill="#2B2118">
          <rect x="0" y="0" width="20" height="11" rx="2" />
          <rect x="22" y="2" width="16" height="9" rx="2" />
          <circle cx="6" cy="13" r="2" />
          <circle cx="15" cy="13" r="2" />
          <circle cx="26" cy="13" r="2" />
          <circle cx="35" cy="13" r="2" />
        </g>
        <g stroke="#DDE5D7" strokeWidth="2" opacity="0.85" strokeLinecap="round">
          <path d="M332 206 q7 -14 0 -26 q-7 -12 0 -24" fill="none" />
        </g>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A night train crossing the hills under a full moon">
      <defs>
        <linearGradient id="pcSkyC" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1F2F3F" />
          <stop offset="100%" stopColor="#3E5B57" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill="url(#pcSkyC)" />
      <circle cx="318" cy="66" r="31" fill="#F2E3B8" />
      <circle cx="318" cy="66" r="42" fill="none" stroke="#F2E3B8" strokeWidth="1" opacity="0.35" />
      <g fill="#F2E3B8" opacity="0.75">
        <circle cx="64" cy="44" r="1.7" />
        <circle cx="112" cy="76" r="1.3" />
        <circle cx="168" cy="38" r="1.8" />
        <circle cx="216" cy="86" r="1.2" />
        <circle cx="258" cy="44" r="1.5" />
        <circle cx="362" cy="116" r="1.4" />
        <circle cx="28" cy="102" r="1.2" />
      </g>
      <path d="M0 174 L66 132 L126 160 L196 116 L268 158 L338 128 L400 166 L400 260 L0 260Z" fill="#243A36" />
      <path d="M0 204 C84 184 152 198 232 190 C306 182 358 194 400 188 L400 260 L0 260Z" fill="#172A25" />
      <path d="M0 234 C92 222 162 236 256 224 C324 216 370 224 400 220 L400 260 L0 260Z" fill="#0E1C18" />
      <g transform="translate(74 204)">
        <rect x="0" y="0" width="120" height="4" fill="#0A1411" opacity="0.9" />
        <rect x="12" y="-10" width="24" height="12" rx="2" fill="#2A3A33" />
        <rect x="38" y="-8" width="20" height="10" rx="1.5" fill="#2A3A33" />
        <rect x="60" y="-8" width="20" height="10" rx="1.5" fill="#2A3A33" />
        <g fill="#F2C46B">
          <rect x="16" y="-7" width="4" height="4" />
          <rect x="25" y="-7" width="4" height="4" />
          <rect x="42" y="-5" width="3" height="3" />
          <rect x="48" y="-5" width="3" height="3" />
          <rect x="64" y="-5" width="3" height="3" />
          <rect x="70" y="-5" width="3" height="3" />
        </g>
      </g>
      <path d="M104 194 C120 184 140 184 156 194" fill="none" stroke="#C9B98E" strokeWidth="1" opacity="0.35" />
      <g fill="#F2C46B" opacity="0.5">
        <circle cx="238" cy="190" r="2" />
        <circle cx="258" cy="186" r="1.5" />
        <circle cx="276" cy="192" r="2" />
      </g>
      <g stroke="#E8D9B0" strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d="M330 204 q8 -16 0 -30 q-8 -14 0 -28" fill="none" />
      </g>
    </svg>
  )
}

export function Postcards() {
  return (
    <section className="section postcards-section" id="postcards">
      <div className="container">
        <div className="postcards-head">
          <Reveal>
            <p className="section-label">
              <span>05</span>
              Postcards from the window
            </p>
            <h2 className="section-title">
              Three views.
              <br />
              <em>One kettle.</em>
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="section-lede">
              No filter, just humidity. The window seat comes with a changing exhibition, and the chai
              comes to it.
            </p>
          </Reveal>
        </div>

        <div className="postcards-grid">
          {postcards.map((card, i) => (
            <Reveal key={card.variant} delay={i * 100}>
              <figure className={`postcard postcard-${i + 1}`}>
                <div className="postcard-art">
                  <PostcardArt variant={card.variant} />
                  <div className="postage-stamp" aria-hidden="true">
                    <span>India Post</span>
                    <strong>25p</strong>
                    <span>RailChai</span>
                  </div>
                  <div className="postmark" aria-hidden="true">
                    <span className="postmark-circle">C-42</span>
                    <span className="postmark-line" />
                    <span className="postmark-line" />
                    <span className="postmark-line" />
                  </div>
                </div>
                <figcaption className="postcard-body">
                  <div className="postcard-title-row">
                    <h3>{card.title}</h3>
                    <span>{card.code}</span>
                  </div>
                  <p className="postcard-message">{card.message}</p>
                  <p className="postcard-sign">— from the 05:40, window seat</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
