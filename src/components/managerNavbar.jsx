import React, { useRef, useEffect } from 'react';
import './AdminNavbar.css';

function ManagerNavbar({ currentView = 'events', onSwitch = () => {} }) {
  // refs for keyboard navigation
  const eventsRef = useRef(null);
  const managerRef = useRef(null);
  const tabs = [ { id: 'events', label: 'Events Approval', ref: eventsRef }, { id: 'manager', label: 'Manager Approval', ref: managerRef } ];

  // Move focus between tabs with Arrow keys and activate with Enter/Space
  const onKeyDown = (e, index) => {
    const key = e.key;
    if (key === 'ArrowRight' || key === 'ArrowDown') {
      e.preventDefault();
      const next = (index + 1) % tabs.length;
      tabs[next].ref.current?.focus();
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      e.preventDefault();
      const prev = (index - 1 + tabs.length) % tabs.length;
      tabs[prev].ref.current?.focus();
    } else if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      onSwitch(tabs[index].id);
    }
  };

  // Keep selected tab focusable
  useEffect(() => {
    // set aria-selected/tabindex via attributes on render; nothing to do here
  }, [currentView]);

  return (
    <div className="admin-navbar" role="tablist" aria-label="Manager controls">
      {tabs.map((t, i) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={currentView === t.id}
          aria-controls={`panel-${t.id}`}
          id={`tab-${t.id}`}
          tabIndex={currentView === t.id ? 0 : -1}
          ref={t.ref}
          className={currentView === t.id ? 'active' : ''}
          onClick={() => onSwitch(t.id)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export default ManagerNavbar;