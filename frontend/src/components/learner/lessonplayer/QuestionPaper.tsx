import type { ComponentType } from 'react'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import { partLetters } from '@/pages/learner/player/prettyOps'
import { GlossLine, HearButton, plainInstruction } from './ReadAid'
import { splitDigits } from './handwritten'
import './player.css'

interface Props {
  /** Lucide icon for the small tag above the question. */
  icon: ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>
  /** The instruction line (supports the GlossLine markup). Shown as the tag. */
  instruction?: string
  /** Plain tag text, used when there is no instruction line (for example "Question 2 of 5"). */
  tagText?: string
  prompt: string
}

/** The question on a clear white paper panel: small tagged instruction, then a large Encode Sans prompt with Lexend numbers. */
export function QuestionPaper({ icon: Icon, instruction, tagText, prompt }: Props) {
  const shown = partLetters(pp(prompt))
  return (
    <div className="tl-paper">
      <div className="tl-tag">
        <span className="tl-tag-ico">
          <Icon size={17} strokeWidth={2.4} aria-hidden />
        </span>
        {instruction !== undefined ? (
          <>
            <GlossLine text={instruction} />
            <HearButton text={plainInstruction(instruction)} label="Hear the top line" />
          </>
        ) : (
          <p className="tl-tag-text">{tagText}</p>
        )}
      </div>
      <p className={`tl-prompt ${shown.length > 80 ? 'long' : ''}`}>{splitDigits(shown, 'tl-pn')}</p>
    </div>
  )
}
