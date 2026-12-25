import type { ComponentType } from 'react'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { partLetters } from '@/pages/learner/player/prettyOps'
import { oneLine } from '@/pages/learner/player/oneLine'
import { isShortSum, splitQuestion } from '@/pages/learner/player/splitQuestion'
import { GlossLine, HearButton, plainInstruction } from './ReadAid'
import { splitDigits } from './handwritten'
import { TableCutout } from './TableCutout'
import type { TablePiece } from '@/pages/learner/player/types'
import './player.css'

interface Props {
  /** Lucide icon for the small tag above the question. */
  icon: ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>
  /** The instruction line (supports the GlossLine markup). Shown as the tag. */
  instruction?: string
  /** Plain tag text, used when there is no instruction line (for example "Question 2 of 5"). */
  tagText?: string
  /** Small muted label at the top of the card (for example "We do · 2 of 3"). */
  meta?: string
  prompt: string
  /** The piece of the printed table the question needs. */
  table?: TablePiece
  /** The answer is in (or the working is shown): mark the cell that was to be read. */
  marked?: boolean
}

/** The question on a clear white paper panel: small tagged instruction, then a large Encode Sans prompt with Lexend numbers. */
export function QuestionPaper({ icon: Icon, instruction, tagText, meta, prompt, table, marked }: Props) {
  // We do / You do (they pass an instruction): the question shows once, big, with only what is left of the line under it.
  const split = instruction !== undefined ? splitQuestion(prompt, instruction) : null
  const said = split?.big ?? prompt
  // With a table on the card, a part already answered is kept as its answer only, so the text stays readable on a small phone.
  const shown = partLetters(pp(table ? said.replace(/^(\([a-h]\)) .*\n(Your answer: )/gm, '$1 $2') : said))
  return (
    <div className={`tl-paper tl-qcard${table ? ' tl-has-cut' : ''}`}>
      {meta && <p className="tl-meta">{meta}</p>}
      <div className="tl-tag">
        <span className="tl-tag-ico">
          <Icon size={17} strokeWidth={2.4} aria-hidden />
        </span>
        {instruction !== undefined ? (
          <>
            {split?.under ? <GlossLine text={oneLine(split.under)} /> : null}
            <HearButton text={plainInstruction(instruction)} label="Hear the top line" />
          </>
        ) : (
          <p className="tl-tag-text">{tagText}</p>
        )}
      </div>
      {split?.lead ? <p className="tl-lead">{oneLine(split.lead)}</p> : null}
      <p className={`tl-prompt ${shown.length > (table ? 110 : 140) ? 'long' : ''}${split && isShortSum(shown) ? ' sum' : ''}`}>{splitDigits(oneLine(shown), 'tl-pn')}</p>
      {table && <TableCutout table={table} marks={marked ? [{ s: table.target.s, what: 'cell' }] : []} />}
    </div>
  )
}
