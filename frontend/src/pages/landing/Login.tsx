import { Link, useNavigate } from 'react-router-dom'
import { useSignedInRedirect } from './LoginParts'
import { AuthFrame } from '../auth-ui/AuthFrame'
import { MainButton } from '@/components/ui/MainButton'

/** Screen 1: two ways in. The learner way is the big one. */
export const Login = () => {
  const navigate = useNavigate()
  const redirecting = useSignedInRedirect()
  if (redirecting) return null

  return (
    <AuthFrame
      title="Log in"
      lead="Learners log in with a Gradia ID and PIN. Parents log in with an email."
      back={{ label: 'Back to home', to: '/' }}
      side={{
        head: 'Back to your',
        green: 'learning',
        text: 'Learners use the Gradia ID and PIN their parent set. Parents use their email and password.',
        note: 'welcome back',
      }}
    >
      <div className="ax-form">
        <div className="ax-btns">
          <MainButton className="ax-btn" onClick={() => navigate('/login/learner')}>
            I'm a learner
          </MainButton>
          <MainButton className="ax-btn" tone="outline" arrow={false} onClick={() => navigate('/login/parent')}>
            I'm a parent
          </MainButton>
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
