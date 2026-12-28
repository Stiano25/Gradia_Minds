import { prettyOps } from './prettyOps.ts'

// Display only: turns x^2, p^12, 5^-3, a^(n+1) into unicode superscripts. Never use on marking or stored data.
const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', n: 'ⁿ', i: 'ⁱ',
}

const toSup = (s: string): string | null => {
  let out = ''
  for (const ch of s) {
    const m = SUP[ch]
    if (!m) return null
    out += m
  }
  return out
}

export function prettyPowers(text: string): string {
  return prettyOps(raisePowers(commas(text)))
}

// 13824 reads as 13,824. A bare 1900 to 2099 is left alone: it may be a year.
function commas(text: string): string {
  if (!text) return text
  return text.replace(/(?<![\d.,^])\d{4,}(?![\d]|,\d)/g, (n) => (/^(19|20)\d\d$/.test(n) ? n : n.replace(/\B(?=(\d{3})+$)/g, ',')))
}

function raisePowers(text: string): string {
  if (!text || !text.includes('^')) return text
  return text.replace(/\^(?:\(([^()]+)\)|([-−]?\d+))/g, (whole, inner?: string, plain?: string) => {
    const sup = toSup((inner ?? plain ?? '').replace(/\s+/g, ''))
    return sup ?? whole
  })
}
