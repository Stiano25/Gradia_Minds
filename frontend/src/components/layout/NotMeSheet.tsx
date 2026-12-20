import { Avatar } from '@/components/avatars'
import { useAuthStore } from '@/store/useAuthStore'
import '@/styles/stage.css'

/** Confirm sheet for the learner "Not me" button. */
export const NotMeSheet = ({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) => {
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
        <p className="gs-p">You'll go back to pick who's learning. Your parent stays signed in.</p>
        <div className="gs-foot">
          <button type="button" className="gs-btn" onClick={onConfirm}>
            Pick someone else
          </button>
          <button type="button" className="gs-ghost" onClick={onCancel}>
            Stay here
          </button>
        </div>
      </div>
    </div>
  )
}

export default NotMeSheet
