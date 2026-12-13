const paths = {
  planner: 'M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1M8 3v4m8-4v4M4 10h16m-12 5 3 2 5-4',
  lab: 'M4 20V9m7 11V4m7 16v-7',
  test: 'M3 18h18M3 14l5-6 5 4 7-8m-5 0h5v5',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  data: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  rain: 'M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 1 7H6m2 3-1 2m6-2-1 2m6-2-1 2',
  sun: 'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  snow: 'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4 0-1-4m10 12-1-4h4M4 14h4l-1 4M17 6l-1 4h4',
  reset: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  leaf: 'M4 20 15 9M6 18C0 6 15 7 20 3c0 10-1 18-14 15Z',
  bowl: 'M2 12h20a10 9 0 0 1-20 0M8 5q-2 2 0 4m5-6q-2 2 0 5m5-3q-2 2 0 4',
  sliders:
    'M3 7h3m4 0h11M3 17h11m4 0h3M6 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m8 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  money: 'M12 2v20m5-15c-2-4-10-3-10 1s10 3 10 8-9 5-11 1',
  check: 'M4 12l5 5L20 6',
}
export type SymbolName = keyof typeof paths
export function Icon({ name, size = 18 }: { name: SymbolName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Logo() {
  return (
    <svg aria-hidden="true" width="37" height="37" viewBox="0 0 40 40">
      <rect width="40" height="40" rx="12" fill="#13523f" />
      <path fill="#c7f290" d="M20 22Q18 6 34 7 33 22 20 22M18 22Q5 23 6 11 18 11 18 22" />
      <path d="M8 24Q20 39 32 24Z" fill="white" />
    </svg>
  )
}

export function Landscape() {
  return (
    <svg className="landscape" aria-hidden="true" viewBox="0 0 320 148">
      <circle cx="225" cy="75" r="47" fill="#f6d782" />
      <path
        d="M156 44q6-5 12 1 5-8 11-6m-44-9q4-3 8 1 3-6 8-5"
        stroke="#c8e7ac"
        strokeWidth="2"
        fill="none"
      />
      <path fill="#51936c" d="M0 148Q90 52 194 91T320 59v89" />
      <path fill="#8abd75" d="M66 148Q210 87 320 75v73" />
      <g fill="#22654d">
        {[108, 126, 270, 292, 313].map((x, i) => (
          <ellipse key={x} cx={x} cy="88" rx="8" ry={22 + (i % 2) * 14} />
        ))}
      </g>
      <path fill="#f5e1ad" d="M149 105V76l25-16 24 16v29M198 105V75h43v30" />
      <path fill="#cf7451" d="M141 79l32-23h44l30 23h-51l-23-16-23 16" />
      <path fill="#255340" d="M165 105V86h15v19M207 85h8v9h-8m17-9h8v9h-8" />
      <path fill="#cee890" d="M27 148Q180 62 320 123v25" />
      <path
        fill="#74ac60"
        d="M69 148q81-51 182-43-105 4-140 43m26 0q58-47 135-39-62 4-91 39m29 0q30-38 82-34-35 2-38 34"
      />
      <path fill="#397d56" d="M0 102q104-22 196 46H0m215 0q67-49 105-48v48" />
    </svg>
  )
}

// Top-down plates with individual toppings, herbs and rice grains.
export function Dish({ index }: { index: number }) {
  return (
    <svg className="dish" aria-hidden="true" viewBox="0 0 100 100">
      <circle cx="50" cy="53" r="46" fill="#533018" opacity=".14" />
      <circle cx="50" cy="49" r="46" fill="#fffdf6" stroke="#ded9c9" />
      <circle
        cx="50"
        cy="49"
        r="40"
        fill={['#bb5b16', '#efe2bc', '#cc7829', '#438147'][index]}
        stroke="#e7dfca"
        strokeWidth="2"
      />
      {index < 2 && (
        <g fill="#fff9e7">
          <path d="M50 10a39 39 0 0 0 0 78Q67 64 48 48T50 10" />
          {Array.from({ length: 35 }, (_, i) => (
            <ellipse
              key={i}
              cx={23 + ((i * 13) % 26)}
              cy={25 + ((i * 17) % 48)}
              rx="2.6"
              ry="1.3"
              fill={i % 6 ? '#ecdfbf' : '#57482c'}
              transform={
                'rotate(' + i * 27 + ' ' + (23 + ((i * 13) % 26)) + ' ' + (25 + ((i * 17) % 48)) + ')'
              }
            />
          ))}
        </g>
      )}
      {index === 0 &&
        [
          [55, 22],
          [68, 30],
          [53, 43],
          [71, 48],
          [63, 66],
          [48, 62],
        ].map(([x, y], i) => (
          <rect
            key={x}
            x={x}
            y={y}
            width="12"
            height="11"
            rx="3"
            fill={i % 2 ? '#f59028' : '#ffbf52'}
            transform={'rotate(' + i * 22 + ' ' + x + ' ' + y + ')'}
          />
        ))}
      {index === 1 && (
        <g transform="rotate(24 50 50)">
          {[22, 34, 46, 58].map((y) => (
            <g key={y}>
              <rect
                x="37"
                y={y}
                width="43"
                height="14"
                rx="7"
                fill="#ec9f50"
                stroke="#994019"
                strokeWidth="2"
              />
              <path d={'M48 ' + (y + 2) + 'l-3 9m13-9-3 9m13-9-3 9'} stroke="#a4491b" strokeWidth="3" />
            </g>
          ))}
        </g>
      )}
      {index === 2 && (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d="M22 49q8-15 22 0t32 0"
              transform={'rotate(' + i * 19 + ' 50 49) translate(0 ' + (((i * 7) % 32) - 16) + ')'}
              stroke="#ffda75"
              strokeWidth="3"
              fill="none"
            />
          ))}
          <ellipse cx="67" cy="33" rx="14" ry="16" fill="#fff8dd" />
          <circle cx="67" cy="34" r="9" fill="#ff9a14" />
          <circle cx="33" cy="58" r="15" fill="#f2b292" stroke="#9d482d" strokeWidth="3" />
          <circle cx="33" cy="58" r="8" fill="#bf7055" />
        </g>
      )}
      {index === 3 &&
        Array.from({ length: 14 }, (_, i) => (
          <g key={i} transform={'rotate(' + i * 26 + ' 50 49)'}>
            <ellipse cx="47" cy="27" rx="10" ry="16" fill={['#95c74d', '#246238', '#d4e879'][i % 3]} />
            <circle cx="45" cy="23" r="6" fill={i % 2 ? '#eb4c2b' : '#ffe68a'} />
          </g>
        ))}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i} transform={'rotate(' + i * 51 + ' 48 46)'}>
          <ellipse
            cx={index === 1 ? 32 : 48}
            cy={index === 1 ? 23 : 36}
            rx="4"
            ry="8"
            fill={i % 2 ? '#33753a' : '#80ba39'}
          />
          <circle cx="49" cy="31" r="2" fill="#b0d04f" />
        </g>
      ))}
    </svg>
  )
}
