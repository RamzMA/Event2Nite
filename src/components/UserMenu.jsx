import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './UserMenu.css';

function getInitials(user) {
  if (!user) return '?';
  const email = user.email || '';
  if (user.displayName) {
    const parts = user.displayName.trim().split(/\s+/);
    return parts.slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || (email[0]?.toUpperCase() || 'U');
  }
  return email[0]?.toUpperCase() || 'U';
}

export default function UserMenu({ user, onLogout }) {
  const navigate = useNavigate();
  const initials = useMemo(() => getInitials(user), [user]);
  const [open, setOpen] = useState(false);
  const closeTimer = useRef(null);

  const openMenu = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    // Small delay to allow cursor to cross any gap comfortably
    closeTimer.current = setTimeout(() => setOpen(false), 200);
  };

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const goMyEvents = () => navigate('/events');

  return (
    <div
      className={`user-menu ${open ? 'open' : ''}`}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <button
        className="avatar"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="User menu"
        onClick={() => setOpen(v => !v)}
        onFocus={openMenu}
        onBlur={scheduleClose}
      >
        {user?.photoURL ? (
          <img src={user.photoURL} alt="Profile" />
        ) : (
          <span className="avatar-initials">{initials}</span>
        )}
      </button>
      <div className="menu" role="menu">
        <button className="menu-item" onClick={goMyEvents}>My Events</button>
        <button className="menu-item critical" onClick={onLogout}>Logout</button>
      </div>
    </div>
  );
}
