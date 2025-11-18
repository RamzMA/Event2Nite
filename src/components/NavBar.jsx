import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { auth } from '../firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import './NavBar.css'

function NavBar() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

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
        {!currentUser ? (
          <>
            <Link to="/login">
              <button className="navbar-button">Login</button>
            </Link>
            <Link to="/register">
              <button className="navbar-button">Register</button>
            </Link>
            <Link to="/managerportal">
              <button className="navbar-button-manager">Manager Portal</button>
            </Link>
          </>
        ) : (
          <>
            <Link to="/managerEvents">
              <button className="navbar-button">My Events</button>
            </Link>
            <Link to="/create-event">
              <button className="navbar-button">Create Event</button>
            </Link>
            <button className="navbar-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
        {/**
         * Placeholder for event creation page link, remeber to delete, push main branch after testing
         */}
      </div>
    </nav>
  )
}

export default NavBar
