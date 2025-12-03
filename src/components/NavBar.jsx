import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { auth } from '../firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import './NavBar.css'
import { useAuth } from '../auth/AuthContext'
import UserMenu from './UserMenu'
import logo from '../assets/event2nite-icon.png'

function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (e) {
      console.error('Logout failed', e);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">

        <Link to="/" className="navbar-brand">
          <img src={logo} alt="Event2Nite Logo" className="navbar-logo-big" />
          <span className="navbar-title">Event2Nite</span>
        </Link>

        <Link to="/search" className="navbar-link">Search</Link>
        <Link to="/events" className="navbar-link">Events</Link>
      </div>

      <div className="navbar-right">
        {!user && (
          <>
            <Link to="/login"><button className="navbar-button">Login</button></Link>
            <Link to="/register"><button className="navbar-button">Register</button></Link>
            <Link to="/managerportal"><button className="navbar-button-manager">Manager Portal</button></Link>
          </>
        )}

        {user && <UserMenu user={user} onLogout={handleLogout} />}
      </div>
    </nav>
  )
}

export default NavBar
