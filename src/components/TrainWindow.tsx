export function TrainWindow() {
  return (
    <div className="hero-visual">
      <div className="hero-orbit" aria-hidden="true" />
      <div className="window-wrap">
        <div className="window-frame">
          <div className="window-glass">
            <svg
              className="landscape"
              viewBox="0 0 520 620"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="Sunrise over the Sahyadri hills, seen from a train window"
            >
              <defs>
                <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F5D9A0" />
                  <stop offset="45%" stopColor="#F0B178" />
                  <stop offset="100%" stopColor="#DE8F62" />
                </linearGradient>
                <linearGradient id="field" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D7AE5B" />
                  <stop offset="100%" stopColor="#B98438" />
                </linearGradient>
                <linearGradient id="river" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7FA59D" />
                  <stop offset="100%" stopColor="#4E7F7B" />
                </linearGradient>
                <radialGradient id="sunGlow">
                  <stop offset="0%" stopColor="#FFF1BE" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#FFF1BE" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F6D8A7" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#F6D8A7" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="vignette" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="55%" stopColor="#2A2015" stopOpacity="0" />
                  <stop offset="100%" stopColor="#2A2015" stopOpacity="0.38" />
                </linearGradient>
              </defs>

              <rect width="520" height="620" fill="url(#sky)" />
              <circle cx="352" cy="180" r="112" fill="url(#sunGlow)" />
              <circle cx="352" cy="180" r="63" fill="#F9DF9B" />
              <circle cx="352" cy="180" r="63" fill="none" stroke="#FFF0C4" strokeWidth="1.5" opacity="0.6" />

              <g className="cloud cloud-a" fill="#FBEED3" opacity="0.72">
                <ellipse cx="118" cy="138" rx="58" ry="13" />
                <ellipse cx="92" cy="130" rx="30" ry="12" />
                <ellipse cx="146" cy="128" rx="26" ry="10" />
              </g>
              <g className="cloud cloud-b" fill="#FBEED3" opacity="0.55">
                <ellipse cx="330" cy="82" rx="70" ry="12" />
                <ellipse cx="300" cy="74" rx="30" ry="10" />
                <ellipse cx="366" cy="72" rx="34" ry="11" />
              </g>
              <g className="cloud cloud-c" fill="#FBEED3" opacity="0.4">
                <ellipse cx="170" cy="268" rx="44" ry="8" />
                <ellipse cx="206" cy="264" rx="24" ry="7" />
              </g>

              <g className="birds" stroke="#4A3928" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75">
                <path d="M86 236 q8 -8 16 0 q8 -8 16 0" />
                <path d="M128 218 q6 -6 12 0 q6 -6 12 0" />
                <path d="M394 250 q7 -7 14 0 q7 -7 14 0" />
                <path d="M430 232 q5 -5 10 0 q5 -5 10 0" />
              </g>

              <path
                d="M0 352 L54 306 L104 330 L164 274 L224 322 L286 286 L348 326 L414 294 L470 322 L520 302 L520 620 L0 620Z"
                fill="#A6B49B"
              />
              <path d="M0 352 L54 306 L104 330 L164 274 L224 322 L286 286 L348 326 L414 294 L470 322 L520 302 L520 620 L0 620Z" fill="url(#haze)" opacity="0.4" />
              <path
                d="M0 406 L64 356 L124 386 L190 338 L252 380 L322 344 L390 386 L456 352 L520 382 L520 620 L0 620Z"
                fill="#78937B"
              />
              <path
                d="M0 448 L70 410 L138 436 L206 398 L276 434 L346 404 L416 442 L482 412 L520 430 L520 620 L0 620Z"
                fill="#557563"
              />

              <path d="M0 466 C84 442 150 458 226 452 C304 446 384 430 520 456 L520 620 L0 620Z" fill="url(#field)" />
              <g stroke="#A87530" strokeWidth="2" opacity="0.45">
                <path d="M0 494 C110 474 220 486 330 470 C402 460 466 464 520 472" fill="none" />
                <path d="M0 526 C96 504 212 518 322 500 C406 486 470 492 520 502" fill="none" />
                <path d="M0 560 C112 540 208 552 330 532 C414 518 480 524 520 534" fill="none" />
                <path d="M0 594 C118 574 236 588 342 566 C420 550 486 558 520 566" fill="none" />
              </g>

              <path
                d="M322 458 C318 486 286 500 294 526 C302 550 278 570 268 620 L342 620 C350 584 322 562 336 534 C350 506 336 484 340 458Z"
                fill="url(#river)"
              />
              <path d="M330 466 C328 492 300 508 310 530" fill="none" stroke="#A9C9BD" strokeWidth="2" opacity="0.55" />

              <g opacity="0.9">
                <path d="M0 512 C58 498 76 474 128 468" fill="none" stroke="#8F6A35" strokeWidth="3" opacity="0.5" />
                <path d="M64 486 l4 22 M96 472 l4 22 M120 466 l4 20" stroke="#6E7B4B" strokeWidth="2" opacity="0.7" />
                <g fill="#F1E4C6" stroke="#6B5B42" strokeWidth="1.2">
                  <rect x="142" y="472" width="18" height="12" />
                  <rect x="164" y="478" width="14" height="9" />
                  <rect x="180" y="468" width="16" height="11" />
                </g>
                <g fill="#A45B3E">
                  <path d="M140 472 l11 -8 l11 8Z" />
                  <path d="M178 468 l9 -7 l9 7Z" />
                </g>
              </g>

              <g transform="translate(338 406)" opacity="0.92">
                <path d="M-10 26 C80 22 160 28 250 20" fill="none" stroke="#4F4635" strokeWidth="2" />
                <rect x="68" y="8" width="34" height="15" rx="3" fill="#7A3B26" />
                <rect x="102" y="10" width="28" height="13" rx="2" fill="#E7D5B2" />
                <rect x="130" y="10" width="28" height="13" rx="2" fill="#E7D5B2" />
                <rect x="74" y="1" width="7" height="7" fill="#4F4635" />
                <g fill="#4F4635">
                  <circle cx="78" cy="23" r="3" />
                  <circle cx="94" cy="23" r="3" />
                  <circle cx="110" cy="23" r="3" />
                  <circle cx="126" cy="23" r="3" />
                  <circle cx="142" cy="23" r="3" />
                </g>
                <g fill="#F6E8D0" opacity="0.7">
                  <circle cx="78" cy="-7" r="4" />
                  <circle cx="70" cy="-15" r="6" />
                  <circle cx="86" cy="-23" r="8" />
                </g>
              </g>

              <g stroke="#4C5B45" strokeWidth="3" fill="none" opacity="0.85">
                <path d="M58 468 v-58 M45 414 h26 M50 428 h16 M52 442 h12" />
                <path d="M100 452 v-42 M90 414 h20 M94 426 h12" />
              </g>
              <g stroke="#43382A" strokeWidth="1.6" opacity="0.5">
                <path d="M58 410 C58 430 62 448 66 470" />
                <path d="M100 410 C100 424 102 440 104 456" />
              </g>

              <g fill="#334B3B">
                <path d="M0 620 L0 572 C22 566 40 574 54 590 C64 602 70 612 72 620Z" />
                <path d="M520 620 L520 560 C496 566 480 580 470 598 C464 608 460 614 458 620Z" />
                <path d="M118 620 C126 602 146 590 164 590 C176 590 184 598 190 620Z" opacity="0.8" />
                <path d="M378 620 C382 606 396 596 412 596 C426 596 438 606 442 620Z" opacity="0.8" />
              </g>
              <g stroke="#3D5542" strokeWidth="2" opacity="0.7">
                <path d="M142 592 l-8 -26 M158 590 l4 -32 M170 594 l12 -24" />
              </g>

              <rect width="520" height="620" fill="url(#vignette)" />
            </svg>
            <div className="glass-sheen" aria-hidden="true" />
          </div>
          <div className="window-bar window-bar-v" aria-hidden="true" />
          <div className="window-bar window-bar-h" aria-hidden="true" />
          <div className="window-latch" aria-hidden="true" />
        </div>
        <div className="window-sill" aria-hidden="true" />
      </div>

      <div className="chai-glass" aria-hidden="true">
        <span className="steam steam-1" />
        <span className="steam steam-2" />
        <span className="steam steam-3" />
        <svg viewBox="0 0 110 150" role="presentation">
          <ellipse cx="55" cy="139" rx="41" ry="8" fill="#2A2015" opacity="0.18" />
          <ellipse cx="55" cy="135" rx="40" ry="7" fill="#E9D6B6" stroke="#2A2015" strokeWidth="1.5" />
          <path
            d="M28 54 h54 l-5 67 a10 10 0 0 1-10 9 H43 a10 10 0 0 1-10-9Z"
            fill="#F4E7CF"
            fillOpacity="0.75"
            stroke="#2A2015"
            strokeWidth="2.2"
          />
          <path d="M31 76 h48 l-3.7 44 a8 8 0 0 1-8 7.4H42.7a8 8 0 0 1-8-7.4Z" fill="#B9602F" />
          <path d="M32 76 h46 l-0.8 9 H32.8Z" fill="#D98A50" opacity="0.8" />
          <path d="M37 86 c8 5 25 5 34 0" fill="none" stroke="#F4E7CF" strokeWidth="3" opacity="0.5" />
          <g stroke="#2A2015" strokeWidth="1.6" opacity="0.55">
            <path d="M34 61 h42" />
            <path d="M35 68 h40" />
          </g>
          <path d="M82 62 c10 2 12 10 6 14" fill="none" stroke="#F4E7CF" strokeWidth="2" opacity="0.7" />
        </svg>
      </div>

      <div className="hero-ticket" aria-hidden="true">
        <div className="ticket-top">
          <span>Indian Railways</span>
          <span>0512</span>
        </div>
        <div className="ticket-brand">RAILCHAI</div>
        <div className="ticket-route">
          <span>Bombay C.</span>
          <span className="ticket-arrow">→</span>
          <span>Pune</span>
        </div>
        <div className="ticket-grid">
          <div>
            <small>Coach</small>
            <strong>C</strong>
          </div>
          <div>
            <small>Berth</small>
            <strong>42</strong>
          </div>
          <div>
            <small>Class</small>
            <strong>2S</strong>
          </div>
        </div>
        <div className="ticket-dash" />
        <div className="ticket-foot">
          <span>One cutting chai</span>
          <span>₹15</span>
        </div>
        <div className="ticket-barcode" />
      </div>

      <div className="hero-stamp" aria-hidden="true">
        <span className="stamp-small">Indian Railways</span>
        <span className="stamp-hindi">चाय</span>
        <span className="stamp-small">Since 1952</span>
      </div>

      <p className="hero-caption">The view from C-42, somewhere past Karjat.</p>
    </div>
  )
}
