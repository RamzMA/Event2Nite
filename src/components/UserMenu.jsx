import { useMemo } from 'react';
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

  const goMyEvents = () => navigate('/events');

  return (
    <div className="user-menu">
      <button className="avatar" aria-haspopup="menu" aria-label="User menu">
        {user?.photoURL ? (
          <img src={user.photoURL} alt="Profile" />
        ) : (
          <span className="avatar-initials">{initials}</span>
        )}
      </button>
      <div className="menu">
        <button className="menu-item" onClick={goMyEvents}>My Events</button>
        <button className="menu-item critical" onClick={onLogout}>Logout</button>
      </div>
    </div>
  );
}
