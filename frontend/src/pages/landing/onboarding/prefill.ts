/** The child's details carried from sign-up to the add-learner wizard. No secrets. */
const KEY = 'gradia-onboard-child'

export interface ChildPrefill {
  name: string
  gid: string
  grade: number
}

export function writeChildPrefill(p: ChildPrefill) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* storage unavailable: the wizard starts empty */
  }
}

export function readChildPrefill(): ChildPrefill | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) || 'null')
    return d && typeof d.name === 'string' && typeof d.gid === 'string' && [7, 8, 9].includes(d.grade) ? d : null
  } catch {
    return null
  }
}

export function clearChildPrefill() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
