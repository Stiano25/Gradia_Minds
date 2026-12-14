import '@/styles/login-flow.css'

/** Confirm sheet for the learner "Not me" button. */
export const NotMeSheet = ({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) => (
  <div className="lg-root" style={{ display: 'contents' }}>
    <div className="lg-scrim" onClick={onCancel} />
    <div className="lg-sheet" role="dialog" aria-modal="true" aria-labelledby="lg-notme-title">
      <div className="t" />
      <h2 id="lg-notme-title">Not {name || 'you'}?</h2>
      <p className="lg-sub">You'll go back to pick who's learning. Your parent stays signed in.</p>
      <button type="button" className="lg-btn" onClick={onConfirm}>
        Pick someone else
      </button>
      <button type="button" className="lg-ghost" onClick={onCancel}>
        Stay here
      </button>
    </div>
  </div>
)

export default NotMeSheet
