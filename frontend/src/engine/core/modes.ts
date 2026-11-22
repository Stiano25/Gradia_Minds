/**
 * Subject-neutral teaching modes, shared by every tool (and every subject).
 *   show  = I do:  the tool plays by itself.
 *   try   = we do: the child acts, the tool guides the next move.
 *   alone = you do: the child acts with no hints until a miss.
 */
export type ToolMode = 'idle' | 'show' | 'try' | 'alone'
export type OfferedMode = Exclude<ToolMode, 'idle'>

export const ALL_MODES: OfferedMode[] = ['show', 'try', 'alone']

export const MODE_LABELS: Record<OfferedMode, string> = { show: 'Show me', try: 'Let me try', alone: 'On my own' }

/** What the line under the title says in "on my own" while there is nothing to help with yet: nothing (empty means no bubble). */
export const ALONE_LINE = ''

/** Is the child the one acting (we do or you do)? */
export const isChildTurn = (mode: ToolMode) => mode === 'try' || mode === 'alone'

/** Should the next move be pointed out (pulse + outline)? Always in we do, only after a miss in you do. */
export const guideShows = (mode: ToolMode, missed: boolean) => mode === 'try' || (mode === 'alone' && missed)
