import './EventsListPage.css';
import NavBar from '../components/NavBar';
import EventsList from '../components/EventsList';
import Footer from '../components/Footer';

function EventsListPage() {
  return (
    <div className="events-list-page">
      <NavBar />
      <div className="events-list-content">
        <h1>All Events Tonight</h1>
        <EventsList />
      </div>
      <Footer />
    </div>
  );
}

export default EventsListPage;