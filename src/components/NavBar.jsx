import { Link } from 'react-router-dom'
import './NavBar.css'

function NavBar() {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-brand">
          Event2Nite
        </Link>
        <Link to="/search" className="navbar-link">
        Search
        </Link>
        <Link to="/events" className="navbar-link">
          Events
        </Link>
      </div>
      <div className="navbar-right">
        <Link to="/login">
          <button className="navbar-button">Login</button>
        </Link>
        <Link to="/register">
          <button className="navbar-button">Register</button>
        </Link>
        <Link to="/managerportal">
          <button className="navbar-button-manager">Manager Portal</button>
        </Link>
        {/**
         * Placeholder for event creation page link, remeber to delete, push main branch after testing
         */}

        <Link to="/managerEvents">
          <button className="navbar-button">manager events</button>
        </Link>

        <Link to="/create-event">
          <button className="navbar-button">placeHolderEvent</button>
        </Link>
      </div>
    </nav>
  )
}

export default NavBar
