import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <div>
      <h1>Event2Nite</h1>
      <Link to="/login">
        <button>Login</button>
      </Link>
      <Link to="/register">
        <button>Register</button>
      </Link>
    </div>
  )
}

export default HomePage
