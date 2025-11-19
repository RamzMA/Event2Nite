import { useState, useEffect } from 'react';
import './detailsPage.css';
import { useParams } from 'react-router-dom';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { app } from '../firebase.js';
import NavBar from '../components/NavBar'; 
import dividerImage from '../assets/divider.png';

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
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  
  useEffect(() => {
  if (!eventId) {
    console.warn("⚠️ No eventId in URL params");
    setLoading(false);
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
        const data = snap.data();
        console.log("✅ Event found:", data);
        // Map Firestore fields to our UI model
        const jsDate = data?.date?.toDate ? data.date.toDate() : null;
        const formattedDate = jsDate
          ? jsDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
          : "";
        const formattedTime = jsDate
          ? jsDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
          : "";

        setEventData({
          name: data?.title ?? data?.name ?? "",
          date: formattedDate,
          time: formattedTime,
          location: data?.address ?? data?.location ?? data?.city ?? "",
          organiser: data?.organiser ?? "",
          genre: data?.genre ?? "",
          information: data?.description ?? data?.type ?? ""
        });
        setNotFound(false);
      } else {
        console.warn("❌ No such event:", eventId);
        setNotFound(true);
      }
    } catch (err) {
      console.error("🔥 Firestore error:", err);
    } finally {
      setLoading(false);
    }
  };

  fetchEventDetails();
}, [eventId]);

  return (
    <div className="details-page">
      <NavBar />
      <div className="details">
        {loading && <p>Loading event…</p>}
        {!loading && notFound && <p>Event not found.</p>}
        {!loading && !notFound && (
        <>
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
        </>
        )}
      </div>
    </div>
  );
}

export default DetailsPage;