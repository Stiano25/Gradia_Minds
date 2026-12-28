import { Fragment } from 'react'
import type { TablePiece } from '@/pages/learner/player/types'
import './player.css'

/** One mark on part `s`: its row, the column, or the cell where they meet (which tints both). */
export interface TableMark {
  s: number
  what: 'row' | 'col' | 'cell'
}

/** A cut-out from a printed book of tables: the rows and columns round the number to look up. */
export function TableCutout({ table, marks = [] }: { table: TablePiece; marks?: TableMark[] }) {
  const { cols, sections, target } = table
  // A skipped column or row is drawn as a break, so neighbours on paper are never faked.
  const colBreak = (i: number) => i > 0 && cols[i] - cols[i - 1] > 1
  const rowNo = (r: string) => Number(r.replace('.', ''))
  const span = cols.length + cols.filter((_, i) => colBreak(i)).length + 2
  const has = (s: number, ...what: TableMark['what'][]) => marks.some((m) => m.s === s && what.includes(m.what))
  return (
    <figure className="tl-cut">
      <table>
        <caption>{table.title}</caption>
        <thead>
          <tr>
            <th className="x" scope="col">x</th>
            {cols.map((c, i) => (
              <Fragment key={c}>
                {colBreak(i) && <th className="gap" aria-hidden="true">⋯</th>}
                <th scope="col" className={i === target.c && marks.some((m) => m.what !== 'row') ? 'on' : undefined}>{c}</th>
              </Fragment>
            ))}
            <th className="more" aria-hidden="true" />
          </tr>
        </thead>
        {sections.map((sec, s) => (
          <tbody key={s}>
            {sec.label && (
              <tr className="part">
                <th colSpan={span} scope="colgroup">{sec.label}</th>
              </tr>
            )}
            {sec.rows.map((row, r) => {
              const rowOn = r === sec.hit && has(s, 'row', 'cell')
              return (
                <Fragment key={row.r}>
                  {r > 0 && rowNo(row.r) - rowNo(sec.rows[r - 1].r) > 1 && (
                    <tr className="break" aria-hidden="true">
                      <th>⋮</th>
                      <td colSpan={span - 1} />
                    </tr>
                  )}
                  <tr className={rowOn ? 'on' : undefined}>
                    <th scope="row">{row.r}</th>
                    {row.cells.map((v, i) => {
                      const colOn = i === target.c && has(s, 'col', 'cell')
                      const hit = r === sec.hit && i === target.c && has(s, 'cell')
                      return (
                        <Fragment key={cols[i]}>
                          {colBreak(i) && <td className="gap" aria-hidden="true" />}
                          <td className={hit ? 'hit' : colOn ? 'col' : undefined}>
                            <span>{v}</span>
                          </td>
                        </Fragment>
                      )
                    })}
                    <td className="more" aria-hidden="true" />
                  </tr>
                </Fragment>
              )
            })}
          </tbody>
        ))}
      </table>
    </figure>
  )
}
