import { Link, useNavigate } from 'react-router-dom'
import { useSignedInRedirect } from './LoginParts'
import { AuthFrame } from '../auth-ui/AuthFrame'

/** Screen 1: two ways in. The learner way is the big one. */
export const Login = () => {
  const navigate = useNavigate()
  const redirecting = useSignedInRedirect()
  if (redirecting) return null

  return (
    <AuthFrame
      title="Log in"
      lead="Learners log in with a Gradia ID and PIN. Parents log in with an email."
      icon={3}
      cluster={[0, 3, 2]}
      back={{ label: 'Back to home', to: '/' }}
      side={{
        head: 'Log in to',
        green: 'Gradia Minds',
        text: 'Learners use the Gradia ID and PIN their parent set. Parents use their email and password.',
        note: 'welcome back',
      }}
    >
      <div className="ax-form">
        <div className="ax-btns">
          <button type="button" className="ax-btn" onClick={() => navigate('/login/learner')}>
            I'm a learner
          </button>
          <button type="button" className="ax-btn s" onClick={() => navigate('/login/parent')}>
            I'm a parent
          </button>
        </div>
        <p className="ax-note">new here? Your parent sets up your Gradia ID and PIN.</p>
        <div className="ax-links">
          <span>
            Parent without an account? <Link to="/signup" className="ax-link">Create one</Link>
          </span>
        </div>
      </div>
    </AuthFrame>
  )
}
