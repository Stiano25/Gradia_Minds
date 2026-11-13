/** Sticker art for each Grades 1-3 section, shared by the badges page and the celebration. */

export const SectionSticker = ({ k, size = 92 }: { k: string; size?: number }) => {
  const c = { width: size, height: size, viewBox: '0 0 100 100', 'aria-hidden': true } as const
  switch (k) {
    case 'concept':
      return (
        <svg {...c}>
          <path d="M34 60 L26 92 L42 84 L50 94 L52 62 Z" fill="#F5A524" />
          <path d="M66 60 L74 92 L58 84 L50 94 L48 62 Z" fill="#D98A0E" />
          <circle cx="50" cy="40" r="32" fill="#5B3FA8" />
          <circle cx="50" cy="40" r="25" fill="#7C65B9" />
          <text x="50" y="48" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" fontFamily="Outfit, sans-serif">
            1st
          </text>
        </svg>
      )
    case 'whole_numbers':
      return (
        <svg {...c}>
          {[70, 54, 38].map((y, i) => (
            <g key={y}>
              <ellipse cx="50" cy={y + 8} rx="30" ry="12" fill="#D98A0E" />
              <ellipse cx="50" cy={y} rx="30" ry="12" fill={i === 2 ? '#F9C97C' : '#F5A524'} stroke="#D98A0E" strokeWidth="2" />
            </g>
          ))}
          <ellipse cx="50" cy="38" rx="16" ry="5" fill="none" stroke="#D98A0E" strokeWidth="2" />
        </svg>
      )
    case 'fractions':
      return (
        <svg {...c}>
          <path d="M50 14 C80 14 90 44 78 70 C68 90 36 92 24 72 C12 50 24 14 50 14 Z" fill="#F5A524" />
          <path d="M50 24 C72 24 80 46 71 65 C63 80 40 82 32 68 C23 52 32 24 50 24 Z" fill="#FBDBA7" />
          <ellipse cx="50" cy="52" rx="9" ry="16" fill="#D98A0E" transform="rotate(-12 50 52)" />
          <path d="M50 14 C54 6 62 4 68 6 C62 12 56 14 50 14 Z" fill="#5B3FA8" />
        </svg>
      )
    case 'addition':
      return (
        <svg {...c}>
          <rect x="8" y="34" width="32" height="32" rx="8" fill="#7C65B9" />
          <rect x="60" y="34" width="32" height="32" rx="8" fill="#5B3FA8" />
          <path d="M50 38 V62 M38 50 H62" stroke="#F5A524" strokeWidth="9" strokeLinecap="round" />
        </svg>
      )
    case 'subtraction':
      return (
        <svg {...c}>
          <rect x="8" y="34" width="32" height="32" rx="8" fill="#7C65B9" />
          <rect x="60" y="34" width="32" height="32" rx="8" fill="#BDB2DC" strokeDasharray="5 4" stroke="#5B3FA8" strokeWidth="3" />
          <path d="M40 50 H60" stroke="#F5A524" strokeWidth="9" strokeLinecap="round" />
        </svg>
      )
    case 'multiplication':
      return (
        <svg {...c}>
          {[0, 1, 2].flatMap((r) =>
            [0, 1, 2].map((q) => (
              <circle key={`${r}${q}`} cx={24 + q * 26} cy={24 + r * 26} r="9" fill={(r + q) % 2 ? '#F5A524' : '#5B3FA8'} />
            )),
          )}
        </svg>
      )
    case 'division':
      return (
        <svg {...c}>
          {[22, 50, 78].map((x) => (
            <g key={x}>
              <circle cx={x} cy="50" r="13" fill="#fff" stroke="#9D8CCB" strokeWidth="3" />
              <circle cx={x - 3} cy="48" r="3.5" fill="#F5A524" />
              <circle cx={x + 4} cy="54" r="3.5" fill="#F5A524" />
            </g>
          ))}
        </svg>
      )
    default:
      return (
        <svg {...c}>
          <path d="M50 8 L61 36 L92 38 L68 58 L76 90 L50 72 L24 90 L32 58 L8 38 L39 36 Z" fill="#F5A524" stroke="#D98A0E" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      )
  }
}
