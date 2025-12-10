import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFirestore, doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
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
  const [isManager, setIsManager] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const closeTimer = useRef(null);
  const db = getFirestore();
  const auth = getAuth();

  const openMenu = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 200);
  };

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    if (user) {
      // Check manager privileges
      const qManager = query(collection(db, 'managerPriv'), where('email', '==', user.email));
      // Check admin privileges
      const qAdmin = query(collection(db, 'adminPriv'), where('email', '==', user.email));

      Promise.all([getDocs(qManager), getDocs(qAdmin)])
        .then(([managerSnap, adminSnap]) => {
          setIsManager(!managerSnap.empty);
          setIsAdmin(!adminSnap.empty);
        })
        .catch((error) => {
          setIsManager(false);
          setIsAdmin(false);
        });
    } else {
      setIsManager(false);
      setIsAdmin(false);
    }
  }, [user, db]);

  const goMyEvents = () => navigate('/my-events');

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
  {isManager && <button className="menu-item" onClick={() => navigate('/managerEvents')}>Manager Panel</button>}
  {isAdmin && <button className="menu-item" onClick={() => navigate('/admin')}>Admin Panel</button>}
        <button className="menu-item critical" onClick={onLogout}>Logout</button>
      </div>
    </div>
  );
}
