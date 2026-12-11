import { Link, useNavigate } from 'react-router-dom'
import { LgBrand, LgPhone, useSignedInRedirect } from './LoginParts'

/** Screen 1: two doors. The learner door is the big one. */
export const Login = () => {
  const navigate = useNavigate()
  const redirecting = useSignedInRedirect()
  if (redirecting) return null

  return (
    <LgPhone>
      <LgBrand />
      <div className="lg-sp" />
      <h1 className="lg-h1">Ready to learn?</h1>
      <p className="lg-sub">Pick who is here.</p>
      <button type="button" className="lg-door" style={{ marginTop: 22 }} onClick={() => navigate('/login/learner')}>
        <span className="dot" aria-hidden="true" />
        <span className="sq" aria-hidden="true" />
        <h2>I'm a learner</h2>
        <p>Use your Gradia ID</p>
      </button>
      <button type="button" className="lg-pdoor" style={{ marginTop: 14 }} onClick={() => navigate('/login/parent')}>
        I'm a parent <span>Email</span>
      </button>
      <div className="lg-sp" />
      <div className="lg-hand">new here? ask your parent to add you</div>
      <Link to="/" className="lg-ghost mut" style={{ marginTop: 6 }}>
        Back to home
      </Link>
    </LgPhone>
  )
}
