import { asset } from './Brand'
import type { SuiteProgram } from '../data/suite'

/** Stands in the preview when a program has no picture yet (noPicture in platform.generated.json). */
export function SuiteBlank({ program }: { program: SuiteProgram }) {
  return (
    <div className="suite-blank">
      <img src={asset(`media/suite/${program.logo}.svg`)} width="96" height="96" alt="" />
      <b>ArchiTECH {program.name}</b>
      <span>No picture of this program yet.</span>
    </div>
  )
}
