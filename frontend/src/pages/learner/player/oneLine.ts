/*
 * Display only: non-breaking spaces so a line never splits a number from its unit, or a ratio at its colon.
 * A bare "step 1: 5" is not a ratio. A very long ratio may still break after a colon, so it fits a 360px screen.
 */

const UNIT = String.raw`(?:°C|°|kg|g|km|cm|mm|m²|m³|m|ml|metres?|litres?|hectares?|acres?|degrees?|kWh|hours?|minutes?|seconds?|days?|weeks?|months?|years?|learners|pupils|students)(?![a-z])`
/** "1,500", "36 000", "2.5". */
const NUM = String.raw`\d+(?:[,.]\d+|\s\d{3}(?!\d))*`
const AMOUNT = String.raw`(?:KSh\s)?${NUM}(?:\s?${UNIT})?`
const SINGLE = new RegExp(String.raw`KSh\s${NUM}(?:\s${UNIT})?|${NUM}\s${UNIT}|\d{1,3}(?:\s\d{3}(?!\d))+`, 'g')
const RATIO = new RegExp(`${AMOUNT}(?:(?:\\s+:\\s+|:)${AMOUNT})+`, 'g')
const LONGEST = 20

const glue = (s: string) => s.replace(/\s/g, '\u00a0')

export const oneLine = (t: string) => t.replace(SINGLE, glue).replace(RATIO, (r) => (r.length > LONGEST ? r : glue(r)))
