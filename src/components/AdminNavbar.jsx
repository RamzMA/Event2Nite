import React from 'react';
import './AdminNavbar.css';

function AdminNavbar({ currentView, onSwitch }) {
  return (
    <div className="admin-navbar">
      <button 
        className={currentView === 'events' ? 'active' : ''} 
        onClick={() => onSwitch('events')}
      >
        Events Approval
      </button>
      <button 
        className={currentView === 'manager' ? 'active' : ''} 
        onClick={() => onSwitch('manager')}
      >
        Manager Approval
      </button>
    </div>
  );
}

export default AdminNavbar;