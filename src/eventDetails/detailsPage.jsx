// CHANGES:
// 1) Use explicit admin detection via `adminPriv` (isAdmin flag).
// 2) "Delete Event" button is now admin-only, not manager-only.

import { useState, useEffect } from 'react';
import './detailsPage.css';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getFirestore,
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc
} from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { app } from '../firebase.js';
import NavBar from '../components/NavBar'; 
import Footer from '../components/Footer';
import dividerImage from '../assets/divider.png';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import marker2x from 'leaflet/dist/images/marker-icon-2x.png';
import marker from 'leaflet/dist/images/marker-icon.png';
import shadow from 'leaflet/dist/images/marker-shadow.png';

// Fix default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: marker2x,
  iconUrl: marker,
  shadowUrl: shadow,
});

const db = getFirestore(app);

//IT   REMOKVED MY FUNNY COMNMENTS
//FUCK
//THEY WERE ACTUIALY USEFUL
//STUPID AI TOUCHING MY COMMENTS
//AHHHHHHHHHHH
//Might as well add map functyionaity

//Here we go

function DetailsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState({
    name: "",
    date: "",
    time: "",
    location: "",
    organiser: "",
    genre: "",
    information: ""
  });
  const [coords, setCoords] = useState(null); // [lat, lng]
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // admin state + deleting state
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleting, setDeleting] = useState(false);
  
  //Getting the address
  async function geocodeAddress(address) {
    if (!address) return null;
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
    try {
      const res = await fetch(url, { headers: { 'Accept-Language': 'en' }});
      const json = await res.json();
      if (json && json.length) {
        return [parseFloat(json[0].lat), parseFloat(json[0].lon)];
      }
    } catch (e) {
      console.error('Geocode failed', e);
    }
    return null;
  }

  // Fetch event details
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
            ? jsDate.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })
            : "";
          const formattedTime = jsDate
            ? jsDate.toLocaleTimeString(undefined, {
                hour: '2-digit',
                minute: '2-digit'
              })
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

          //Will need to split from the coord string
          let coords = data?.coords ?? "";
          let lat;
          let lng;
          const parts = String(coords).split(/[,\s]+/).map(p => p.trim());
          if (parts.length >= 2)
          {
            lat = parseFloat(parts[0]);
            lng = parseFloat(parts[1]);
          }
          
          //Aqcuireng the data
          if (lat && lng)
          {
            setCoords([parseFloat(lat), parseFloat(lng)]);
          }
          else
          {
            // fallback: geocode the address/location via Nominatim
            const address = data?.address ?? data?.location ?? "";
            if (address)
            {
              const g = await geocodeAddress(address);
              if (g) setCoords(g);
            }
          }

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

  // Admin check (email present in adminPriv collection)
  useEffect(() => {
    const auth = getAuth(app);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsAdmin(false);
        return;
      }
      try {
        const q = query(
          collection(db, 'adminPriv'),
          where('email', '==', user.email)
        );
        const snap = await getDocs(q);
        setIsAdmin(!snap.empty);
      } catch (e) {
        console.error('Error checking admin privileges:', e);
        setIsAdmin(false);
      }
    });

    return unsubscribe;
  }, []);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this event? This cannot be undone.")) {
      return;
    }

    try {
      setDeleting(true);
      await deleteDoc(doc(db, 'events', eventId));
      alert('Event deleted successfully.');
      navigate('/events');
    } catch (e) {
      console.error('Error deleting event:', e);
      alert('Failed to delete the event.');
    } finally {
      setDeleting(false);
    }
  };

  // small helper component to recenter map when coords change
  function Recenter({ center })
  {
    const map = useMap();
    useEffect(() =>
    {
      if (center) map.setView(center, 13);
    }, [center, map]);
    return null;
  }

  return (
    <div className="details-page">
      <NavBar />
      <div className="details">
        {loading && <p>Loading event…</p>}
        {!loading && notFound && <p>Event not found.</p>}
        {!loading && !notFound && (
          <>
            <h2 className="name">{eventData.name}</h2>
            <img src={dividerImage} alt="divider"/>
            <h3>{eventData.date}</h3>
            <h3>{eventData.time}</h3>
            <h3>{eventData.location}</h3>
            <div>
              {coords ? (
                <MapContainer center={coords} zoom={13} style={{ height: '320px', width: '100%' }}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={coords}>
                    <Popup>
                      {eventData.name || 'Event location'}
                    </Popup>
                  </Marker>
                  <Recenter center={coords} />
                </MapContainer>
              ) : (
                <p>Map not available (no coordinates).</p>
              )}
            </div>
            <img src={dividerImage} alt="divider"/>
            <h3>Information regarding the event</h3>
            <h4>Organiser: {eventData.organiser}</h4>
            <h4>Genre: {eventData.genre}</h4>
            <p>{eventData.information}</p>
            <img src={dividerImage} alt="divider"/>

            <button>Attend Event</button>

            {isAdmin && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="delete-button"
              >
                {deleting ? "Deleting…" : "Delete Event"}
              </button>
            )}
          </>
        )}
      </div>
      <Footer/>
    </div>
  );
}

export default DetailsPage;
