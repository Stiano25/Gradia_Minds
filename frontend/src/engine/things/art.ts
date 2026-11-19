/**
 * Engine art: one drawing per thing, stored once and drawn as many times as a
 * question needs. Each entry is the inside of a 48 × 48 SVG (viewBox "0 0 48 48").
 *
 * Rules (see docs/learning-blocks-engine-requirements.md, section A):
 * - No words inside pictures, except the value printed on money.
 * - The bottom of the drawing sits near y = 44, so squash/stretch anchors look right.
 * - These are placeholders drawn in code. Better art can replace any entry later
 *   without changing motions, tools or lessons.
 */

import { groundShadowSvg, highlightSvg } from './style'

const OUT = 'stroke-width="2" stroke-linejoin="round" stroke-linecap="round"'

const leaf = (x: number, y: number, flip = false) =>
  `<path d="M${x} ${y} q${flip ? -8 : 8} -6 ${flip ? -14 : 14} 0 q${flip ? 6 : -6} 5 ${flip ? 14 : -14} 0z" fill="#22C55E" stroke="#166534" ${OUT}/>`

const coin = (outer: string, outerStroke: string, inner: string | null, label: string, r = 15) =>
  `<circle cx="24" cy="26" r="${r}" fill="${outer}" stroke="${outerStroke}" ${OUT}/>` +
  (inner ? `<circle cx="24" cy="26" r="${r - 5}" fill="${inner}" stroke="${outerStroke}" stroke-width="1"/>` : '') +
  `<circle cx="24" cy="26" r="${r - 2}" fill="none" stroke="${outerStroke}" stroke-width="0.8" opacity=".5"/>` +
  `<text x="24" y="${label.length > 1 ? 31 : 32}" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-weight="800" font-size="${label.length > 1 ? 13 : 16}" fill="#1F2937">${label}</text>`

const note = (fill: string, stroke: string, label: string) =>
  `<rect x="3" y="14" width="42" height="24" rx="3" fill="${fill}" stroke="${stroke}" ${OUT}/>` +
  `<rect x="6.5" y="17.5" width="35" height="17" rx="2" fill="none" stroke="${stroke}" stroke-width="1" opacity=".6"/>` +
  `<circle cx="14" cy="26" r="5" fill="none" stroke="${stroke}" stroke-width="1.4"/>` +
  `<text x="31" y="31" text-anchor="middle" font-family="Nunito, Arial, sans-serif" font-weight="800" font-size="${label.length > 2 ? 12 : 14}" fill="#1F2937">${label}</text>`

const RAW_ART: Record<string, string> = {
  // ---------------- Food ----------------
  mango:
    `<ellipse cx="24" cy="28" rx="14" ry="16" fill="#F59E0B" stroke="#B45309" ${OUT}/>` +
    `<ellipse cx="31" cy="33" rx="6" ry="7" fill="#EF4444" opacity=".3"/>` +
    `<ellipse cx="18" cy="22" rx="3.5" ry="5" fill="#FDE68A" opacity=".75"/>` +
    `<path d="M24 12 q1 -4 5 -6" fill="none" stroke="#166534" ${OUT}/>` +
    leaf(28, 7),
  orange:
    `<circle cx="24" cy="28" r="15" fill="#F97316" stroke="#C2410C" ${OUT}/>` +
    `<ellipse cx="18" cy="22" rx="4" ry="3" fill="#FDBA74" opacity=".85"/>` +
    `<circle cx="28" cy="32" r=".9" fill="#C2410C"/><circle cx="32" cy="27" r=".9" fill="#C2410C"/><circle cx="25" cy="37" r=".9" fill="#C2410C"/>` +
    `<path d="M24 13 v-3" stroke="#166534" ${OUT}/>` +
    leaf(24, 11),
  apple:
    `<path d="M24 16 C18 10 7 13 8 26 C9 38 17 44 24 41 C31 44 39 38 40 26 C41 13 30 10 24 16Z" fill="#DC2626" stroke="#7F1D1D" ${OUT}/>` +
    `<ellipse cx="16" cy="24" rx="3" ry="5" fill="#FCA5A5" opacity=".7"/>` +
    `<path d="M24 16 q0 -6 4 -9" fill="none" stroke="#78350F" ${OUT}/>` +
    leaf(26, 10),
  banana:
    `<path d="M9 13 C13 30 29 38 42 30 C41 37 30 43 20 39 C10 35 5 24 9 13Z" fill="#FACC15" stroke="#A16207" ${OUT}/>` +
    `<path d="M13 20 C18 31 28 35 38 32" fill="none" stroke="#CA8A04" stroke-width="1.2"/>` +
    `<path d="M9 13 l-1 -3" stroke="#78350F" ${OUT}/><circle cx="41.5" cy="31" r="1.4" fill="#78350F"/>`,
  avocado:
    `<path d="M24 5 C31 5 32 13 35 19 C41 28 39 43 24 43 C9 43 7 28 13 19 C16 13 17 5 24 5Z" fill="#4D7C0F" stroke="#365314" ${OUT}/>` +
    `<path d="M24 9 C29 9 30 15 32 20 C37 28 35 39 24 39 C13 39 11 28 16 20 C18 15 19 9 24 9Z" fill="#D9F99D"/>` +
    `<circle cx="24" cy="30" r="6.5" fill="#92400E" stroke="#78350F" stroke-width="1.2"/>` +
    `<ellipse cx="22" cy="28" rx="2" ry="1.4" fill="#D97706" opacity=".7"/>`,
  pawpaw:
    `<ellipse cx="24" cy="27" rx="12" ry="17" fill="#FBBF24" stroke="#B45309" ${OUT}/>` +
    `<path d="M14 18 C17 11 31 11 34 18 C30 15 18 15 14 18Z" fill="#65A30D" opacity=".85"/>` +
    `<ellipse cx="19" cy="25" rx="2.5" ry="6" fill="#FDE68A" opacity=".7"/>` +
    `<path d="M24 10 v-4" stroke="#4D7C0F" ${OUT}/>`,
  pineapple:
    `<path d="M24 16 l-4 -10 l4 5 l3 -8 l1 9 l6 -6 l-3 10z" fill="#22C55E" stroke="#166534" ${OUT}/>` +
    `<ellipse cx="24" cy="31" rx="11" ry="13" fill="#F59E0B" stroke="#B45309" ${OUT}/>` +
    `<path d="M15 24 L31 40 M19 19 L35 35 M13 31 L24 42 M29 19 L13 35 M34 24 L18 40 M35 31 L26 41" stroke="#B45309" stroke-width="1.1" opacity=".75"/>`,
  watermelon:
    `<path d="M5 17 A19 19 0 0 0 43 17 Z" fill="#16A34A" stroke="#14532D" ${OUT}/>` +
    `<path d="M8.5 17 A15.5 15.5 0 0 0 39.5 17 Z" fill="#F8FAFC"/>` +
    `<path d="M10.5 17 A13.5 13.5 0 0 0 37.5 17 Z" fill="#EF4444"/>` +
    `<ellipse cx="17" cy="22" rx="1" ry="1.7" fill="#111827"/><ellipse cx="24" cy="26" rx="1" ry="1.7" fill="#111827"/><ellipse cx="31" cy="22" rx="1" ry="1.7" fill="#111827"/><ellipse cx="24" cy="20" rx="1" ry="1.7" fill="#111827"/>`,
  maize:
    `<path d="M24 44 C14 40 10 30 12 22 C16 30 20 36 24 44Z" fill="#65A30D" stroke="#365314" ${OUT}/>` +
    `<ellipse cx="24" cy="22" rx="8" ry="16" fill="#FACC15" stroke="#A16207" ${OUT}/>` +
    `<path d="M18 14 H30 M17 19 H31 M16.5 24 H31.5 M17 29 H31 M18 34 H30 M21 7 V37 M24 6 V38 M27 7 V37" stroke="#CA8A04" stroke-width=".9" opacity=".8"/>` +
    `<path d="M24 44 C34 40 38 30 36 22 C32 30 28 36 24 44Z" fill="#84CC16" stroke="#365314" ${OUT}/>`,
  egg:
    `<path d="M24 8 C33 8 38 22 38 30 C38 38 32 43 24 43 C16 43 10 38 10 30 C10 22 15 8 24 8Z" fill="#E7C9A0" stroke="#92400E" ${OUT}/>` +
    `<ellipse cx="18" cy="22" rx="3" ry="5" fill="#FDF4E3" opacity=".8"/>`,
  mandazi:
    `<path d="M7 38 C10 24 18 10 24 10 C30 10 38 24 41 38 C34 42 14 42 7 38Z" fill="#D97706" stroke="#92400E" ${OUT}/>` +
    `<path d="M16 32 C18 24 21 18 24 16" fill="none" stroke="#FBBF24" stroke-width="3" opacity=".7"/>` +
    `<circle cx="28" cy="30" r="1" fill="#92400E"/><circle cx="21" cy="35" r="1" fill="#92400E"/><circle cx="31" cy="35" r="1" fill="#92400E"/>`,
  chapati:
    `<ellipse cx="24" cy="30" rx="19" ry="13" fill="#F3C77A" stroke="#A16207" ${OUT}/>` +
    `<ellipse cx="16" cy="27" rx="3" ry="2" fill="#B45309" opacity=".5"/><ellipse cx="29" cy="25" rx="2.5" ry="1.6" fill="#B45309" opacity=".5"/>` +
    `<ellipse cx="24" cy="34" rx="3.5" ry="2" fill="#B45309" opacity=".45"/><ellipse cx="33" cy="32" rx="2" ry="1.4" fill="#B45309" opacity=".5"/>`,
  sweet_potato:
    `<path d="M7 31 C5 21 17 13 29 13 C39 13 44 20 41 28 C37 37 22 41 14 39 C10 38 8 35 7 31Z" fill="#B4532A" stroke="#7C2D12" ${OUT}/>` +
    `<path d="M41 24 l5 -3" stroke="#7C2D12" ${OUT}/><path d="M8 33 l-5 3" stroke="#7C2D12" ${OUT}/>` +
    `<path d="M17 22 q3 2 6 0 M26 30 q3 2 6 0" fill="none" stroke="#7C2D12" stroke-width="1" opacity=".7"/>`,
  tomato:
    `<circle cx="24" cy="28" r="15" fill="#EF4444" stroke="#991B1B" ${OUT}/>` +
    `<ellipse cx="18" cy="23" rx="3.5" ry="3" fill="#FCA5A5" opacity=".8"/>` +
    `<path d="M24 14 l-6 -2 l4 4 l-5 2 l7 0 l0 5 l3 -5 l6 1 l-4 -3 l4 -4 l-6 2 z" fill="#22C55E" stroke="#166534" stroke-width="1.2" stroke-linejoin="round"/>`,

  // ---------------- Animals ----------------
  hen:
    `<path d="M9 26 l-6 -6 l7 2 l-4 -7 l7 5z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.2"/>` +
    `<ellipse cx="21" cy="30" rx="13" ry="10" fill="#F8FAFC" stroke="#334155" ${OUT}/>` +
    `<path d="M14 29 q6 6 12 0" fill="none" stroke="#94A3B8" stroke-width="1.5"/>` +
    `<circle cx="33" cy="18" r="6" fill="#F8FAFC" stroke="#334155" ${OUT}/>` +
    `<path d="M30 12 l1.5 -4 l2 3 l2 -3 l1 4z" fill="#DC2626"/>` +
    `<path d="M38.5 17 l5 2 l-5 2z" fill="#F97316"/><path d="M36 22 q1 3 -1 4" fill="#DC2626"/>` +
    `<circle cx="34.5" cy="17" r="1" fill="#1F2937"/>` +
    `<path d="M18 40 v4 M24 40 v4 M16 44 h4 M22 44 h4" stroke="#F97316" ${OUT}/>`,
  chick:
    `<circle cx="22" cy="31" r="11" fill="#FDE047" stroke="#A16207" ${OUT}/>` +
    `<circle cx="30" cy="18" r="7" fill="#FDE047" stroke="#A16207" ${OUT}/>` +
    `<path d="M36.5 17 l5 2 l-5 2z" fill="#F97316"/><circle cx="32" cy="16.5" r="1.1" fill="#1F2937"/>` +
    `<path d="M15 30 q5 5 10 0" fill="none" stroke="#CA8A04" stroke-width="1.5"/>` +
    `<path d="M19 42 v2.5 M25 42 v2.5" stroke="#F97316" ${OUT}/>`,
  goat:
    `<ellipse cx="21" cy="26" rx="13" ry="8" fill="#E5E7EB" stroke="#4B5563" ${OUT}/>` +
    `<path d="M12 33 v10 M17 33 v10 M25 33 v10 M30 33 v10" stroke="#4B5563" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M8 23 l-3 -4" stroke="#4B5563" ${OUT}/>` +
    `<ellipse cx="37" cy="17" rx="5" ry="6.5" fill="#E5E7EB" stroke="#4B5563" ${OUT} transform="rotate(20 37 17)"/>` +
    `<path d="M34 12 q-3 -6 2 -9 M38 11 q0 -6 5 -7" fill="none" stroke="#78716C" ${OUT}/>` +
    `<path d="M38 23 l-1 5 l3 -4" fill="#9CA3AF"/><circle cx="38" cy="15" r="1" fill="#1F2937"/>`,
  cow:
    `<ellipse cx="21" cy="26" rx="14" ry="9" fill="#FFFFFF" stroke="#374151" ${OUT}/>` +
    `<path d="M13 21 q4 -3 7 1 q-1 5 -6 4 z M24 27 q5 -3 8 1 q-2 5 -7 3z" fill="#1F2937"/>` +
    `<path d="M11 34 v9 M16 34 v9 M26 34 v9 M31 34 v9" stroke="#374151" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M7 24 q-4 4 -2 9" fill="none" stroke="#374151" ${OUT}/>` +
    `<ellipse cx="38" cy="20" rx="6" ry="7" fill="#FFFFFF" stroke="#374151" ${OUT}/>` +
    `<ellipse cx="39" cy="25" rx="5" ry="3.2" fill="#FBCFE8" stroke="#374151" stroke-width="1.2"/>` +
    `<path d="M33 14 q-3 -4 -1 -7 M43 14 q3 -4 1 -7" fill="none" stroke="#A8A29E" ${OUT}/>` +
    `<circle cx="36" cy="18" r="1" fill="#1F2937"/><circle cx="41" cy="18" r="1" fill="#1F2937"/>`,
  sheep:
    `<path d="M14 34 v9 M19 34 v9 M27 34 v9 M32 34 v9" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/>` +
    `<g fill="#F1F5F9" stroke="#64748B" stroke-width="1.6">` +
    `<circle cx="14" cy="26" r="7"/><circle cx="21" cy="21" r="7"/><circle cx="29" cy="21" r="7"/><circle cx="33" cy="28" r="6"/><circle cx="23" cy="31" r="8"/><circle cx="13" cy="31" r="5"/></g>` +
    `<ellipse cx="39" cy="22" rx="5" ry="6" fill="#334155"/><circle cx="40.5" cy="20.5" r="1" fill="#F8FAFC"/>`,
  fish:
    `<path d="M37 24 l9 -8 v16z" fill="#0EA5E9" stroke="#0369A1" ${OUT}/>` +
    `<path d="M4 24 C10 12 30 12 38 24 C30 36 10 36 4 24Z" fill="#38BDF8" stroke="#0369A1" ${OUT}/>` +
    `<path d="M20 16 q4 -5 9 -2 q-4 1 -5 4z" fill="#0EA5E9"/>` +
    `<path d="M16 18 q4 6 0 12 M22 17 q4 7 0 14" fill="none" stroke="#0369A1" stroke-width="1" opacity=".6"/>` +
    `<circle cx="11" cy="22" r="1.8" fill="#0F172A"/>`,
  bird:
    `<path d="M6 28 l-4 -6 l8 3z" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.2"/>` +
    `<ellipse cx="20" cy="29" rx="13" ry="9" fill="#60A5FA" stroke="#1E3A8A" ${OUT}/>` +
    `<circle cx="32" cy="20" r="6.5" fill="#60A5FA" stroke="#1E3A8A" ${OUT}/>` +
    `<path d="M38 19 l6 2 l-6 2z" fill="#F59E0B"/><circle cx="34" cy="18.5" r="1.1" fill="#0F172A"/>` +
    `<path d="M12 27 q8 -8 15 2 q-8 4 -15 -2z" fill="#2563EB"/>` +
    `<path d="M18 38 v5 M23 38 v5" stroke="#F59E0B" ${OUT}/>`,
  butterfly:
    `<ellipse cx="14" cy="17" rx="9" ry="10" fill="#F472B6" stroke="#9D174D" ${OUT} transform="rotate(-20 14 17)"/>` +
    `<ellipse cx="34" cy="17" rx="9" ry="10" fill="#F472B6" stroke="#9D174D" ${OUT} transform="rotate(20 34 17)"/>` +
    `<ellipse cx="16" cy="33" rx="7" ry="8" fill="#A78BFA" stroke="#5B21B6" ${OUT} transform="rotate(20 16 33)"/>` +
    `<ellipse cx="32" cy="33" rx="7" ry="8" fill="#A78BFA" stroke="#5B21B6" ${OUT} transform="rotate(-20 32 33)"/>` +
    `<circle cx="13" cy="16" r="2.4" fill="#FDF2F8"/><circle cx="35" cy="16" r="2.4" fill="#FDF2F8"/>` +
    `<rect x="22.5" y="12" width="3" height="28" rx="1.5" fill="#1F2937"/>` +
    `<path d="M23 12 q-3 -6 -6 -7 M25 12 q3 -6 6 -7" fill="none" stroke="#1F2937" stroke-width="1.4" stroke-linecap="round"/>`,
  dog:
    `<path d="M7 25 q-5 -6 -2 -11" fill="none" stroke="#92400E" stroke-width="2.6" stroke-linecap="round"/>` +
    `<ellipse cx="20" cy="28" rx="13" ry="8" fill="#D97706" stroke="#92400E" ${OUT}/>` +
    `<path d="M11 34 v9 M16 34 v9 M25 34 v9 M30 34 v9" stroke="#92400E" stroke-width="2.6" stroke-linecap="round"/>` +
    `<circle cx="35" cy="20" r="7.5" fill="#D97706" stroke="#92400E" ${OUT}/>` +
    `<path d="M30 15 q-4 4 -2 11 q4 -3 4 -9z" fill="#78350F"/>` +
    `<ellipse cx="41" cy="22" rx="3" ry="2.4" fill="#FCD34D" stroke="#92400E" stroke-width="1"/><circle cx="43" cy="21.5" r="1.2" fill="#1F2937"/>` +
    `<circle cx="36" cy="18" r="1.1" fill="#1F2937"/>`,
  cat:
    `<path d="M8 32 q-7 -2 -4 -12 q2 6 6 7" fill="none" stroke="#4B5563" stroke-width="2.6" stroke-linecap="round"/>` +
    `<ellipse cx="20" cy="31" rx="12" ry="9" fill="#9CA3AF" stroke="#4B5563" ${OUT}/>` +
    `<path d="M14 39 v4 M26 39 v4" stroke="#4B5563" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M28 13 l2 -7 l4 5 h4 l4 -5 l2 7 a8 8 0 1 1 -16 0z" fill="#9CA3AF" stroke="#4B5563" ${OUT}/>` +
    `<circle cx="32.5" cy="16" r="1.2" fill="#1F2937"/><circle cx="39.5" cy="16" r="1.2" fill="#1F2937"/>` +
    `<path d="M36 19 l-1 1.2 h2z" fill="#F472B6"/>` +
    `<path d="M30 20 l-6 -1 M30 21.5 l-6 1 M42 20 l6 -1 M42 21.5 l6 1" stroke="#4B5563" stroke-width=".9"/>`,

  // ---------------- School ----------------
  pencil:
    `<rect x="19" y="6" width="10" height="28" fill="#FACC15" stroke="#A16207" ${OUT}/>` +
    `<path d="M22.3 6 V34 M25.7 6 V34" stroke="#EAB308" stroke-width="1"/>` +
    `<rect x="19" y="4" width="10" height="5" rx="1.5" fill="#F472B6" stroke="#9D174D" stroke-width="1.6"/>` +
    `<rect x="19" y="8" width="10" height="3" fill="#CBD5E1" stroke="#64748B" stroke-width="1.2"/>` +
    `<path d="M19 34 L24 44 L29 34Z" fill="#FDE3B5" stroke="#A16207" ${OUT}/>` +
    `<path d="M22.5 41 L24 44 L25.5 41Z" fill="#374151"/>`,
  crayon:
    `<rect x="18" y="8" width="12" height="27" rx="2" fill="#22C55E" stroke="#166534" ${OUT}/>` +
    `<rect x="18" y="14" width="12" height="15" fill="#F8FAFC" stroke="#166534" stroke-width="1.2"/>` +
    `<path d="M20 18 h8 M20 25 h8" stroke="#22C55E" stroke-width="1.6"/>` +
    `<path d="M18.5 35 L24 44 L29.5 35Z" fill="#4ADE80" stroke="#166534" ${OUT}/>`,
  book:
    `<rect x="9" y="7" width="30" height="36" rx="2.5" fill="#3B82F6" stroke="#1E40AF" ${OUT}/>` +
    `<rect x="9" y="7" width="5" height="36" fill="#1D4ED8"/>` +
    `<rect x="18" y="14" width="16" height="9" rx="1.5" fill="#F8FAFC" stroke="#1E40AF" stroke-width="1"/>` +
    `<path d="M20 17.5 h12 M20 20 h8" stroke="#94A3B8" stroke-width="1"/>`,
  ruler:
    `<rect x="3" y="18" width="42" height="13" rx="2" fill="#FDE68A" stroke="#A16207" ${OUT}/>` +
    `<path d="M7 18 v6 M11 18 v3.5 M15 18 v6 M19 18 v3.5 M23 18 v6 M27 18 v3.5 M31 18 v6 M35 18 v3.5 M39 18 v6 M43 18 v3.5" stroke="#78350F" stroke-width="1.2"/>`,
  eraser:
    `<g transform="rotate(-12 24 28)">` +
    `<rect x="9" y="20" width="30" height="15" rx="3" fill="#F9A8D4" stroke="#9D174D" ${OUT}/>` +
    `<path d="M26 20 h10 a3 3 0 0 1 3 3 v9 a3 3 0 0 1 -3 3 h-10z" fill="#60A5FA" stroke="#1E3A8A" stroke-width="2" stroke-linejoin="round"/></g>`,
  school_bag:
    `<path d="M18 13 q6 -9 12 0" fill="none" stroke="#7F1D1D" stroke-width="3" stroke-linecap="round"/>` +
    `<rect x="10" y="13" width="28" height="30" rx="7" fill="#DC2626" stroke="#7F1D1D" ${OUT}/>` +
    `<path d="M10 22 q14 8 28 0" fill="#B91C1C" stroke="#7F1D1D" stroke-width="1.6"/>` +
    `<rect x="16" y="29" width="16" height="10" rx="3" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.6"/>` +
    `<rect x="22" y="23" width="4" height="4" rx="1" fill="#FACC15"/>`,
  chalk:
    `<g transform="rotate(-25 24 28)"><rect x="7" y="23" width="34" height="9" rx="4.5" fill="#F8FAFC" stroke="#94A3B8" ${OUT}/>` +
    `<path d="M36 23.5 v8" stroke="#CBD5E1" stroke-width="1.5"/></g>` +
    `<circle cx="38" cy="40" r="1.2" fill="#CBD5E1"/><circle cx="42" cy="42" r=".9" fill="#CBD5E1"/>`,

  // ---------------- Counters ----------------
  bottle_top:
    `<circle cx="24" cy="27" r="16" fill="#DC2626" stroke="#7F1D1D" stroke-width="3" stroke-dasharray="2.6 2.2"/>` +
    `<circle cx="24" cy="27" r="11.5" fill="#EF4444" stroke="#991B1B" stroke-width="1.2"/>` +
    `<ellipse cx="19" cy="22" rx="3.5" ry="2.2" fill="#FCA5A5" opacity=".8"/>`,
  stick:
    `<path d="M8 41 L40 9" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M8 41 L40 9" stroke="#B45309" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="M24 25 l5 2" stroke="#92400E" stroke-width="2.2" stroke-linecap="round"/>`,
  stone:
    `<path d="M8 34 C6 26 12 18 20 17 C27 16 34 15 39 21 C44 27 42 37 34 40 C26 43 12 42 8 34Z" fill="#9CA3AF" stroke="#4B5563" ${OUT}/>` +
    `<ellipse cx="18" cy="24" rx="4" ry="2.4" fill="#D1D5DB" opacity=".8"/>` +
    `<path d="M28 31 q4 1 6 -2" fill="none" stroke="#6B7280" stroke-width="1.2"/>`,
  bead:
    `<circle cx="24" cy="27" r="15" fill="#14B8A6" stroke="#0F766E" ${OUT}/>` +
    `<circle cx="24" cy="27" r="4.5" fill="#0F766E"/>` +
    `<ellipse cx="18" cy="21" rx="4" ry="2.6" fill="#5EEAD4" opacity=".85"/>`,
  bean:
    `<path d="M10 28 C8 18 18 12 26 15 C30 17 31 21 35 20 C41 20 42 30 37 36 C31 43 13 40 10 28Z" fill="#991B1B" stroke="#450A0A" ${OUT}/>` +
    `<ellipse cx="17" cy="23" rx="3.5" ry="2" fill="#F87171" opacity=".7"/>` +
    `<path d="M27 21 q2 2 5 1" fill="none" stroke="#FECACA" stroke-width="1.4"/>`,
  shell:
    `<path d="M24 43 C11 37 9 25 14 16 C19 8 29 8 34 16 C39 25 37 37 24 43Z" fill="#FDE68A" stroke="#B45309" ${OUT}/>` +
    `<path d="M24 41 V12 M24 41 C19 32 17 22 18 14 M24 41 C29 32 31 22 30 14 M24 41 C15 34 12 26 13 19 M24 41 C33 34 36 26 35 19" fill="none" stroke="#D97706" stroke-width="1.1"/>`,
  block:
    `<path d="M10 17 L24 10 L38 17 L24 24Z" fill="#7DD3FC" stroke="#0369A1" ${OUT}/>` +
    `<path d="M10 17 V34 L24 42 V24Z" fill="#38BDF8" stroke="#0369A1" ${OUT}/>` +
    `<path d="M38 17 V34 L24 42 V24Z" fill="#0EA5E9" stroke="#0369A1" ${OUT}/>`,
  counter:
    `<ellipse cx="24" cy="31" rx="17" ry="10" fill="#7C3AED" stroke="#4C1D95" ${OUT}/>` +
    `<ellipse cx="24" cy="28" rx="17" ry="10" fill="#A78BFA" stroke="#4C1D95" ${OUT}/>` +
    `<ellipse cx="24" cy="28" rx="10" ry="5.5" fill="#DDD6FE"/>`,

  // ---------------- Money (KSh, simplified, values shown) ----------------
  coin_1: coin('#CBD5E1', '#475569', null, '1', 13),
  coin_5: coin('#FCD34D', '#B45309', null, '5', 14),
  coin_10: coin('#CBD5E1', '#475569', '#FCD34D', '10', 15),
  coin_20: coin('#FCD34D', '#B45309', '#CBD5E1', '20', 16),
  note_50: note('#FCA5A5', '#B91C1C', '50'),
  note_100: note('#C4B5FD', '#6D28D9', '100'),

  // ---------------- Home and play ----------------
  ball:
    `<circle cx="24" cy="27" r="16" fill="#F97316" stroke="#9A3412" ${OUT}/>` +
    `<path d="M9 22 q15 6 30 0 M10 33 q14 -6 28 0" fill="none" stroke="#FFF7ED" stroke-width="2.4"/>` +
    `<ellipse cx="18" cy="19" rx="4" ry="2.6" fill="#FDBA74" opacity=".85"/>`,
  star:
    `<polygon points="24,5 29,18 43,18.6 32,27.5 35.8,41 24,33.3 12.2,41 16,27.5 5,18.6 19,18" fill="#FBBF24" stroke="#B45309" ${OUT}/>` +
    `<path d="M18 21 l4 -1" stroke="#FEF3C7" stroke-width="2" stroke-linecap="round"/>`,
  cup:
    `<path d="M33 21 h3 a6 6 0 0 1 0 12 h-3" fill="none" stroke="#1E40AF" stroke-width="3"/>` +
    `<path d="M9 16 H35 L32 41 a3 3 0 0 1 -3 2 H15 a3 3 0 0 1 -3 -2Z" fill="#60A5FA" stroke="#1E40AF" ${OUT}/>` +
    `<ellipse cx="22" cy="16" rx="13" ry="3" fill="#BFDBFE" stroke="#1E40AF" stroke-width="1.6"/>`,
  jug:
    `<path d="M33 16 q10 2 8 12 q-2 6 -8 6" fill="none" stroke="#0369A1" stroke-width="3"/>` +
    `<path d="M12 9 H32 L30 14 C35 22 34 36 31 42 H13 C10 36 9 22 14 14Z" fill="#E0F2FE" stroke="#0369A1" ${OUT}/>` +
    `<path d="M12 9 l-5 -1 l5 5z" fill="#E0F2FE" stroke="#0369A1" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M13.5 26 C17 28 27 28 31.5 26 C32 33 31 38 30 41 H14 C13 38 12.5 32 13.5 26Z" fill="#38BDF8" opacity=".75"/>`,
  spoon:
    `<g transform="rotate(-30 24 26)"><ellipse cx="24" cy="13" rx="7" ry="9" fill="#CBD5E1" stroke="#475569" ${OUT}/>` +
    `<ellipse cx="22" cy="11" rx="2.5" ry="4" fill="#F1F5F9" opacity=".9"/>` +
    `<rect x="22" y="21" width="4" height="22" rx="2" fill="#94A3B8" stroke="#475569" stroke-width="1.6"/></g>`,
}

/** Where a drawing's ground shadow sits (the default is just under y = 44) and how wide it is, for drawings that sit higher or are wider. */
const SHADOW_AT: Record<string, { cy: number; rx?: number }> = {
  ruler: { cy: 33, rx: 19 }, note_50: { cy: 39.5, rx: 19 }, note_100: { cy: 39.5, rx: 19 }, chapati: { cy: 43.5, rx: 18 },
  coin_1: { cy: 40.5 }, coin_5: { cy: 41.5 }, coin_10: { cy: 42.5 }, coin_20: { cy: 43.5 },
  ball: { cy: 43.5 }, bottle_top: { cy: 43.5 }, bead: { cy: 42.5 }, counter: { cy: 41.5 }, star: { cy: 42 },
}
/** Round objects that had no highlight yet (the coins): the standard white glint, top left. */
const GLINT = new Set(['coin_1', 'coin_5', 'coin_10', 'coin_20'])

/** Every drawing in the shared object style: the original art, a soft ground shadow under it, and a glint on the coins. */
export const THING_ART: Record<string, string> = Object.fromEntries(
  Object.entries(RAW_ART).map(([id, art]) => {
    const at = SHADOW_AT[id] ?? { cy: 44.6 }
    return [id, groundShadowSvg(24, at.cy, at.rx ?? 14, 2.2) + art + (GLINT.has(id) ? highlightSvg(18, 20, 4, 2.4) : '')]
  }),
)

/**
 * Colour option for things that can be recoloured (see COLOURABLE in catalog.ts). The same drawing in any colour:
 * a flat base, two white stripes, a highlight and a darker outline. Drawn in a 100 x 100 box (viewBox "0 0 100 100").
 */
export type ThingColour = 'red' | 'blue' | 'yellow' | 'green'
export const THING_COLOURS: Record<ThingColour, { fill: string; shade: string }> = {
  red: { fill: '#E53935', shade: '#A8231C' },
  blue: { fill: '#1E88E5', shade: '#0B5CAD' },
  yellow: { fill: '#F9C80E', shade: '#B88A00' },
  green: { fill: '#43A047', shade: '#237A2B' },
}

export const COLOURABLE_ART: Record<string, (c: { fill: string; shade: string }) => string> = {
  ball: (c) =>
    `<circle cx="50" cy="50" r="46" fill="${c.fill}"/>` +
    `<path d="M7 42 C 30 28, 70 28, 93 42" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M9 64 C 32 78, 68 78, 91 64" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>` +
    `<ellipse cx="32" cy="24" rx="12" ry="6" fill="#fff" fill-opacity=".6" transform="rotate(-25 32 24)"/>` +
    `<circle cx="50" cy="50" r="46" fill="none" stroke="${c.shade}" stroke-width="4"/>`,
}
