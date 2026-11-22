import type { ToolMode } from '../core/modes'
import type { StepResult } from '../core/types'

/** What every teaching tool tells the page that holds it. */
export type { ToolMode }

export type ToolEvent =
  | { type: 'step_done'; step: number; helped: boolean }
  | { type: 'mistake'; step: number; tapped: number; mistake: string }
  | { type: 'finished'; mode: ToolMode }
  /** Word problems: how the child did on one routine step (see core/types StepResult). */
  | { type: 'step_result'; result: StepResult }

export type ToolSay = { text: string; tone?: 'good' | 'bad' }

export const toolButton =
  'min-h-14 min-w-14 rounded-full px-5 font-brand font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-sun/60'
export const toolButtonMain = `${toolButton} bg-brand-purple text-white hover:bg-brand-purple-deep`
export const toolButtonSide = `${toolButton} border-2 border-brand-purple bg-white text-brand-purple hover:bg-brand-purple-soft`
export const toolButtonQuiet = `${toolButton} border-2 border-slate-300 bg-white text-slate-700 hover:bg-slate-50`
