/**
 * Tool ladders for the maths tools: how much each tool leaves to the child. Only the number line has one so
 * far. Mirrors backend/engine/packs/maths/toolLadders.js (generated: npm run gen:engine).
 */
import type { ToolLadder } from '../../core/toolLadder'

/** Number line: 0 fully marked ones line, 1 tens then zoom (today's default), 2 the child chooses, 3 open line. */
export const NUMBER_LINE_LADDER: ToolLadder = [
  { level: 0, id: 'ones_line', label: 'Fully marked ones line', short: 'Every one is marked; the child hops along it', status: 'planned' },
  { level: 1, id: 'tens_then_zoom', label: 'Tens, then zoom', short: 'A line marked in tens, then a zoom into the last ten', status: 'live' },
  { level: 2, id: 'child_chooses', label: 'The child chooses the hop and the line', short: 'The child picks the hop size, then the line that fits it', status: 'live' },
  { level: 3, id: 'open_line', label: 'Open number line', short: 'A blank line; the child marks it', status: 'planned' },
]

/** The level the number line plays when none is asked for. */
export const DEFAULT_LINE_LEVEL = 1
