import './EventsListPage.css';
import NavBar from '../components/NavBar';
import EventsList from '../components/EventsList';
import EventsFilterBar from '../components/EventsFilterBar';
import React, { useState } from 'react';
import Footer from '../components/Footer';

function EventsListPage() {
  const [filters, setFilters] = useState({ sort: 'date-asc', category: 'all' })
  return (
    <div className="events-list-page">
      <NavBar />
      <div className="events-list-content">
        <h1>All Events</h1>
  <EventsFilterBar value={filters} onChange={setFilters} />
  <EventsList filters={filters} />
      </div>
      <Footer />
    </div>
  );
}

export default EventsListPage;