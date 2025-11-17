import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import EventsApproval from '../components/EventsApproval';
import './AdminPage.css';

function AdminPage() {
  return (
    <div className="admin-page">
      <NavBar />
      <EventsApproval />
      <Footer />
    </div>
  );
}

export default AdminPage;