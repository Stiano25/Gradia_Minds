import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import type { FamilyProfile } from '@/types'
import '@/styles/stage.css'
import { GhostButton, MainButton } from '@/components/ui/MainButton'

interface NotMeSheetProps {
  name: string
  /** The family's other learner profiles (never the one signed in). Empty on a Gradia ID session. */
  others?: FamilyProfile[]
  /** The child picked someone else: the caller starts the same switch flow the profile picker uses. */
  onPick?: (profile: FamilyProfile) => void
  /** Leave this profile (back to the family screen, or sign out on a Gradia ID session). */
  onConfirm: () => void
  onCancel: () => void
  /** Wording of the leave button. */
  leaveLabel?: string
}

/** Sheet behind the learner's picture: pick another family profile, or sign out. */
export const NotMeSheet = ({ name, others = [], onPick, onConfirm, onCancel, leaveLabel = 'Sign out' }: NotMeSheetProps) => {
  const user = useAuthStore((s) => s.user)
  return (
    <div className="gs-ovs">
      <div className="gs-scrim" onClick={onCancel} />
      <div className="gs-sheet" role="dialog" aria-modal="true" aria-labelledby="lg-notme-title">
        <div className="t" />
        <div className="gs-big" style={{ width: 80, height: 80 }}>
          <Avatar id={user?.avatar} name={user?.name || name} size={80} />
        </div>
        <h2 id="lg-notme-title" className="gs-h">Not {name || 'you'}?</h2>
        {others.length > 0 && onPick ? (
          <>
            <p className="gs-p">Who is learning now?</p>
            <div className="gs-row" style={{ gap: '16px 14px', marginTop: 0 }}>
              {others.map((p) => (
                <button key={p.id} type="button" className="gs-who" style={{ width: 96, fontSize: 15 }} onClick={() => onPick(p)}>
                  <span className="gs-av">
                    <Avatar id={p.avatar} name={p.name} size={72} />
                  </span>
                  <span className="nm">{p.name}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="gs-p">You'll leave this profile. Your parent stays signed in.</p>
        )}
        <div className="gs-foot">
          <MainButton className="gs-btn" arrow={false} onClick={onConfirm}>
            {leaveLabel}
          </MainButton>
          <GhostButton className="gs-ghost" onClick={onCancel}>
            Stay here
          </GhostButton>
        </div>
      </div>
    </div>
  )
}

export default NotMeSheet
