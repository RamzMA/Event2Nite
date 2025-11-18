import React, { useState } from 'react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import AdminNavbar from '../components/AdminNavbar';
import EventsApproval from '../components/EventsApproval';
import ManagerApproval from '../components/ManagerApproval';
import './AdminPage.css';

function AdminPage() {
  const [currentView, setCurrentView] = useState('events');

  return (
    <div className="admin-page">
      <NavBar />
      <AdminNavbar currentView={currentView} onSwitch={setCurrentView} />
      {currentView === 'events' ? <EventsApproval /> : <ManagerApproval />}
      <Footer />
    </div>
  );
}

export default AdminPage;