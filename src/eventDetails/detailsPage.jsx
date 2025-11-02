import { useState, useEffect } from 'react';
import './detailsPage.css';
import { useNavigate, useParams } from 'react-router-dom';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { app } from '../firebase.js';
import NavBar from '../components/NavBar'; 
import dividerImage from '../assets/divider.png';

const auth = getAuth(app);
const db = getFirestore(app);

function DetailsPage() {
  const { eventId } = useParams();
  const [eventData, setEventData] = useState({
    name: "",
    date: "",
    time: "",
    location: "",
    organiser: "",
    genre: "",
    information: ""
  });
  
  useEffect(() => {
  if (!eventId) {
    console.warn("⚠️ No eventId in URL params");
    return;
  }

  console.log("🔍 Trying to fetch event:", eventId);

  const fetchEventDetails = async () => {
    try {
      const ref = doc(db, "events", eventId);
      console.log("📂 Document path:", ref.path);
      const snap = await getDoc(ref);
      console.log("📄 Snapshot exists?", snap.exists());

      if (snap.exists()) {
        console.log("✅ Event found:", snap.data());
      } else {
        console.warn("❌ No such event:", eventId);
      }
    } catch (err) {
      console.error("🔥 Firestore error:", err);
    }
  };

  fetchEventDetails();
}, [eventId]);

  return (
    <div className="details-page">
      <NavBar />
      <div className="details">
        <h2 className="name">
          {eventData.name}
        </h2>
        <img src={dividerImage} alt="divider"/>
        <h3>{eventData.date}</h3>
        <h3>{eventData.time}</h3>
        <h3>{eventData.location}</h3>
        <p>Map here</p>
        <img src={dividerImage} alt="divider"/>
        <h3>Information regarding the event</h3>
        <h4>Organiser: {eventData.organiser}</h4>
        <h4>Genre: {eventData.genre}</h4>
        <p>{eventData.information}</p>
        <img src={dividerImage} alt="divider"/>
        <button>Attend Event</button>
      </div>
    </div>
  );
}

export default DetailsPage;