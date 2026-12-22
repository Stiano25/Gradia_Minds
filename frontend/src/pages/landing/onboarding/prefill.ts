/** The child's details carried from sign-up to the add-learner wizard. No secrets. */
const KEY = 'gradia-onboard-child'

export interface ChildPrefill {
  name: string
  gid: string
  grade: number
  /** The parent account that signed up: nobody else gets these details. */
  parentId: string
}

/** The parent who ticked consent in this page load. Memory only: never stored, so a refresh asks again. */
let consentedBy: string | null = null

export const markConsented = (parentId: string) => {
  consentedBy = parentId
}

export const hasConsented = (parentId: string) => consentedBy === parentId

export function writeChildPrefill(p: ChildPrefill) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* storage unavailable: the wizard starts empty */
  }
}

/** Only for the account that signed up; details left by any other account are cleared. */
export function readChildPrefill(parentId: string): ChildPrefill | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) || 'null')
    if (!d) return null
    if (d.parentId !== parentId) {
      clearChildPrefill()
      return null
    }
    return typeof d.name === 'string' && typeof d.gid === 'string' && [7, 8, 9].includes(d.grade) ? d : null
  } catch {
    return null
  }
}

/** Once the child is added (or the parent signs out): forget the details and the consent mark. */
export function clearChildPrefill() {
  consentedBy = null
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
