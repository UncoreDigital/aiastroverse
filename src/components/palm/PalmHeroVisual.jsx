/**
 * Original celestial line-art SVG illustration representing traditional
 * palmistry — anatomical open palm silhouette, major crease paths (heart,
 * head, life, fate, sun), landmark nodes, and subtle orbital reticle.
 * Pure decorative visual (aria-hidden), zero external assets, reduced-motion safe.
 */
export default function PalmHeroVisual() {
  return (
    <div className="palm-hero-visual" aria-hidden="true">
      <div className="palm-hero-frame">
        <svg
          className="palm-hero-svg"
          viewBox="0 0 420 520"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="palmAura" cx="50%" cy="54%" r="48%">
              <stop offset="0%" stopColor="rgba(223, 192, 122, 0.16)" />
              <stop offset="55%" stopColor="rgba(183, 169, 230, 0.08)" />
              <stop offset="100%" stopColor="rgba(7, 11, 24, 0)" />
            </radialGradient>
            <linearGradient id="handStroke" x1="120" y1="80" x2="300" y2="440" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="rgba(240, 223, 168, 0.85)" />
              <stop offset="52%" stopColor="rgba(223, 192, 122, 0.62)" />
              <stop offset="100%" stopColor="rgba(183, 169, 230, 0.55)" />
            </linearGradient>
            <linearGradient id="heartLineGrad" x1="168" y1="242" x2="294" y2="210" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#b7a9e6" />
              <stop offset="100%" stopColor="#f0dfa8" />
            </linearGradient>
            <linearGradient id="lifeLineGrad" x1="184" y1="262" x2="232" y2="408" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f0dfa8" />
              <stop offset="100%" stopColor="#b7a9e6" />
            </linearGradient>
          </defs>

          {/* Soft ambient glow inside arch */}
          <ellipse cx="210" cy="272" rx="168" ry="200" fill="url(#palmAura)" />

          {/* Subtle celestial reticle rings */}
          <circle
            cx="210"
            cy="262"
            r="174"
            stroke="rgba(223, 192, 122, 0.16)"
            strokeWidth="0.9"
            strokeDasharray="3 7"
            className="palm-orbit-slow"
          />
          <circle
            cx="210"
            cy="262"
            r="142"
            stroke="rgba(183, 169, 230, 0.18)"
            strokeWidth="0.75"
          />
          <line x1="210" y1="54" x2="210" y2="82" stroke="rgba(223, 192, 122, 0.35)" strokeWidth="0.9" />
          <line x1="210" y1="452" x2="210" y2="478" stroke="rgba(223, 192, 122, 0.35)" strokeWidth="0.9" />
          <line x1="28" y1="262" x2="52" y2="262" stroke="rgba(183, 169, 230, 0.28)" strokeWidth="0.9" />
          <line x1="368" y1="262" x2="392" y2="262" stroke="rgba(183, 169, 230, 0.28)" strokeWidth="0.9" />

          {/* Graceful open right-palm silhouette */}
          <path
            d="
              M 164 446
              C 162 414, 157 390, 148 368
              C 138 345, 114 316, 102 292
              C 93 274, 98 258, 111 257
              C 124 256, 134 270, 145 289
              C 151 299, 155 305, 157 298
              C 159 272, 158 232, 159 198
              C 160 156, 162 126, 167 110
              C 171 98, 186 98, 189 111
              C 192 129, 191 162, 191 190
              C 191 198, 195 198, 196 189
              C 198 152, 200 108, 206 89
              C 210 75, 227 75, 230 90
              C 234 111, 232 154, 231 189
              C 231 198, 235 198, 237 189
              C 241 154, 246 116, 253 102
              C 258 91, 274 94, 275 109
              C 276 130, 270 172, 266 204
              C 265 212, 269 213, 272 206
              C 280 184, 290 158, 299 148
              C 306 140, 320 146, 317 161
              C 313 185, 300 226, 295 256
              C 291 284, 292 318, 286 350
              C 281 378, 268 402, 264 446
            "
            stroke="url(#handStroke)"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="rgba(13, 20, 42, 0.42)"
          />

          {/* Subtle wrist bracelets */}
          <path
            d="M 167 408 Q 214 419 262 408"
            stroke="rgba(223, 192, 122, 0.25)"
            strokeWidth="0.9"
          />
          <path
            d="M 166 420 Q 214 430 263 420"
            stroke="rgba(183, 169, 230, 0.2)"
            strokeWidth="0.8"
          />

          {/* Heart Line */}
          <path
            d="M 289 248 C 258 242, 224 238, 194 221 C 182 214, 174 206, 168 198"
            stroke="url(#heartLineGrad)"
            strokeWidth="2.1"
            strokeLinecap="round"
            className="palm-crease palm-crease-1"
          />

          {/* Head Line */}
          <path
            d="M 161 258 C 194 264, 231 273, 264 292 C 271 296, 276 300, 280 304"
            stroke="rgba(240, 223, 168, 0.9)"
            strokeWidth="1.95"
            strokeLinecap="round"
            className="palm-crease palm-crease-2"
          />

          {/* Life Line */}
          <path
            d="M 161 258 C 182 276, 199 304, 205 338 C 209 361, 207 382, 201 399"
            stroke="url(#lifeLineGrad)"
            strokeWidth="2.1"
            strokeLinecap="round"
            className="palm-crease palm-crease-3"
          />

          {/* Fate Line */}
          <path
            d="M 225 397 C 224 358, 226 318, 229 278 C 231 254, 232 232, 231 214"
            stroke="rgba(183, 169, 230, 0.78)"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeDasharray="4 4"
            className="palm-crease palm-crease-4"
          />

          {/* Sun / Apollo Line */}
          <path
            d="M 255 316 C 256 290, 258 264, 261 236"
            stroke="rgba(223, 192, 122, 0.56)"
            strokeWidth="1.15"
            strokeLinecap="round"
          />

          {/* Delicate landmark nodes */}
          {[
            [176, 111],
            [217, 87],
            [264, 108],
            [307, 155],
            [111, 268],
            [161, 258],
            [194, 221],
            [289, 248],
            [229, 278],
            [205, 338],
            [201, 399],
            [225, 397],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx < 5 ? '2.4' : '2.8'}
              fill={idx % 2 === 0 ? '#f0dfa8' : '#b7a9e6'}
              fillOpacity={idx < 5 ? '0.85' : '0.92'}
            />
          ))}

          {/* Fine star sparkle accents */}
          <path
            d="M 108 138 L 111 147 L 120 150 L 111 153 L 108 162 L 105 153 L 96 150 L 105 147 Z"
            fill="#f0dfa8"
            fillOpacity="0.8"
          />
          <path
            d="M 334 316 L 336 322 L 342 324 L 336 326 L 334 332 L 332 326 L 326 324 L 332 322 Z"
            fill="#b7a9e6"
            fillOpacity="0.72"
          />
          <circle cx="88" cy="368" r="1.8" fill="#f0dfa8" fillOpacity="0.6" />
          <circle cx="330" cy="112" r="1.6" fill="#b7a9e6" fillOpacity="0.65" />

          {/* Thin editorial callout hairlines */}
          <g className="palm-callout">
            <line x1="289" y1="248" x2="342" y2="232" stroke="rgba(240, 223, 168, 0.4)" strokeWidth="0.8" />
            <text x="347" y="235" fill="#f0dfa8" fontSize="10.5" letterSpacing="1.6" fontFamily="var(--font-sans)">
              HEART
            </text>
          </g>
          <g className="palm-callout">
            <line x1="280" y1="304" x2="338" y2="304" stroke="rgba(240, 223, 168, 0.4)" strokeWidth="0.8" />
            <text x="344" y="307" fill="#cdd2e4" fontSize="10.5" letterSpacing="1.6" fontFamily="var(--font-sans)">
              HEAD
            </text>
          </g>
          <g className="palm-callout">
            <line x1="201" y1="382" x2="112" y2="394" stroke="rgba(183, 169, 230, 0.42)" strokeWidth="0.8" />
            <text x="106" y="397" textAnchor="end" fill="#b7a9e6" fontSize="10.5" letterSpacing="1.6" fontFamily="var(--font-sans)">
              LIFE
            </text>
          </g>
          <g className="palm-callout">
            <line x1="229" y1="358" x2="306" y2="386" stroke="rgba(183, 169, 230, 0.36)" strokeWidth="0.8" />
            <text x="311" y="389" fill="#b7a9e6" fontSize="10.5" letterSpacing="1.6" fontFamily="var(--font-sans)">
              FATE
            </text>
          </g>
        </svg>

        <div className="palm-hero-caption">
          <span className="palm-caption-dot" />
          <span>On-device landmark mapping · Heart, Head, Life &amp; Fate creases</span>
        </div>
      </div>
    </div>
  );
}
