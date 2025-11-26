import React, { useState } from 'react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import ManagerNavbar from '../components/managerNavbar';
import EventsApproval from '../components/EventsApproval';
import ManagerApproval from '../components/ManagerApproval';
import './ManagerPage.css';

function ManagerPage() {
  const [currentView, setCurrentView] = useState('events');

  return (
    <div className="manager-page">
      <NavBar />
      <ManagerNavbar currentView={currentView} onSwitch={setCurrentView} />
      {currentView === 'events' ? <EventsApproval /> : <ManagerApproval />}
      <Footer />
    </div>
  );
}

export default ManagerPage;