import { create } from 'zustand'
import { api, type LearnerNodeCatalog } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'

/**
 * The Grade 7-9 lesson catalog, shared by the frame (card count), the home page and the Cards tab,
 * so one request feeds all three. The copy belongs to one learner: a different learner never sees it.
 */
interface CatalogState {
  owner: string | null
  catalog: LearnerNodeCatalog | null
  status: 'idle' | 'loading' | 'ready' | 'error'
  load: (force?: boolean) => Promise<LearnerNodeCatalog>
}

let inflight: Promise<LearnerNodeCatalog> | null = null
let inflightOwner: string | null = null

const currentId = () => {
  const id = useAuthStore.getState().user?.id
  return id === undefined || id === null ? null : String(id)
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  owner: null,
  catalog: null,
  status: 'idle',
  load: async (force = false) => {
    const me = currentId()
    const s = get()
    if (s.owner !== me) set({ owner: me, catalog: null, status: 'idle' })
    if (inflight && inflightOwner === me) return inflight
    const have = get().catalog
    if (!force && have && get().owner === me) return have
    if (!have) set({ status: 'loading' })
    inflightOwner = me
    const p = api.learner
      .getNodeCatalog()
      .then((catalog) => {
        if (currentId() === me) set({ owner: me, catalog, status: 'ready' })
        return catalog
      })
      .catch((e) => {
        if (currentId() === me && !get().catalog) set({ status: 'error' })
        throw e
      })
      .finally(() => {
        if (inflight === p) inflight = null
      })
    inflight = p
    return p
  },
}))

/** The catalog for the signed-in learner, or null while unknown. */
export const useNodeCatalog = () => {
  const me = useAuthStore((s) => (s.user?.id === undefined || s.user?.id === null ? null : String(s.user.id)))
  const owner = useCatalogStore((s) => s.owner)
  const catalog = useCatalogStore((s) => s.catalog)
  const status = useCatalogStore((s) => s.status)
  const mine = owner === me
  return { catalog: mine ? catalog : null, status: mine ? status : ('idle' as const) }
}
