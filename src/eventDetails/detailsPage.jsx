// CHANGES:
// 1) Use explicit admin detection via `adminPriv` (isAdmin flag).
// 2) "Delete Event" button is now admin-only, not manager-only.

import { useState, useEffect } from 'react';
import './detailsPage.css';
import { useAuth } from '../auth/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getFirestore,
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  runTransaction,
  setDoc
} from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { app } from '../firebase.js';
import NavBar from '../components/NavBar'; 
import Footer from '../components/Footer';
import dividerImage from '../assets/divider.png';
import EventMap from '../components/EventMap';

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
    organiserName: "",
    genre: "",
    eventType: "",
    information: "",
    attendees: 0,
    capacity: null
  });
  const [coords, setCoords] = useState(null); // [lat, lng]
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [managerEmail, setManagerEmail] = useState(null);

  // admin state + deleting state
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { user } = useAuth();
  const [isAttending, setIsAttending] = useState(false);
  
  // derived capacity/attendance helpers
  const capacity = typeof eventData.capacity === 'number' ? eventData.capacity : null;
  const attendees = typeof eventData.attendees === 'number' ? eventData.attendees : 0;
  const hasCapacity = capacity !== null && capacity > 0;
  const isEventFull = hasCapacity && attendees >= capacity;
  const remainingSpots = hasCapacity ? Math.max(0, capacity - attendees) : null;
  
  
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

          // Store manager email for later query
          const eventManagerEmail = data?.managerEmail || null;
          setManagerEmail(eventManagerEmail);

          // Fetch organiser name from managerPriv if managerEmail exists
          let organiserName = data?.organiser ?? "";
          if (eventManagerEmail) {
            try {
              const managerQuery = query(
                collection(db, 'managerPriv'),
                where('email', '==', eventManagerEmail)
              );
              const managerSnap = await getDocs(managerQuery);
              if (!managerSnap.empty) {
                const managerData = managerSnap.docs[0].data();
                organiserName = managerData.organiserName || managerData.name || organiserName;
              }
            } catch (err) {
              console.error('Error fetching manager data:', err);
            }
          }

          setEventData({
            name: data?.title ?? data?.name ?? "",
            date: formattedDate,
            time: formattedTime,
            location: data?.address ?? data?.location ?? data?.city ?? "",
            organiser: data?.organiser ?? "",
            organiserName: organiserName,
            eventType: data?.type ?? data?.genre ?? "",
            information: data?.description ?? "",
            attendees: typeof data?.attendees === 'number' ? data.attendees : 0,
            capacity: typeof data?.capacity === 'number' ? data.capacity : null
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

  // check if current user is attending this event
  useEffect(() => {
    let mounted = true;
    async function checkAttending() {
      if (!user || !eventId) {
        if (mounted) setIsAttending(false);
        return;
      }
      try {
        const attendRef = doc(db, 'users', user.uid, 'attending', eventId);
        const snap = await getDoc(attendRef);
        if (mounted) setIsAttending(snap.exists());
      } catch (e) {
        console.error('Error checking attending status', e);
      }
    }
    checkAttending();
    return () => { mounted = false };
  }, [user, eventId]);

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

  const handleAttendToggle = async () => {
    if (!user) {
      alert('Please log in to attend events.');
      return;
    }
    const eventDocRef = doc(db, 'events', eventId);
    const attendDocRef = doc(db, 'users', user.uid, 'attending', eventId);

    try {
      if (isAttending) {
        // remove attendance: decrement counter and delete attending doc
        await runTransaction(db, async (t) => {
          const eSnap = await t.get(eventDocRef);
          if (!eSnap.exists()) throw new Error('Event not found');

          const data = eSnap.data() || {};
          const currAttendees = Number(data.attendees ?? 0);

          // only decrement if user is actually marked as attending
          const attendSnap = await t.get(attendDocRef);
          if (!attendSnap.exists()) {
            return; // nothing to do
          }

          t.update(eventDocRef, { attendees: Math.max(0, currAttendees - 1) });
          t.delete(attendDocRef);
        });

        setIsAttending(false);
        setEventData(prev => ({
          ...prev,
          attendees: Math.max(0, (typeof prev.attendees === 'number' ? prev.attendees : 0) - 1)
        }));
      } else {
        // add attendance: capacity-aware increment and create attending doc
        await runTransaction(db, async (t) => {
          const eSnap = await t.get(eventDocRef);
          if (!eSnap.exists()) throw new Error('Event not found');

          const data = eSnap.data() || {};
          const currAttendees = Number(data.attendees ?? 0);
          const cap = typeof data.capacity === 'number' ? data.capacity : null;

          // if already attending in DB, don't double-count
          const attendSnap = await t.get(attendDocRef);
          if (attendSnap.exists()) {
            return;
          }

          if (cap !== null && cap > 0 && currAttendees >= cap) {
            throw new Error('EVENT_FULL');
          }

          t.update(eventDocRef, { attendees: currAttendees + 1 });
          t.set(attendDocRef, { eventId, attendedAt: new Date(), title: eventData.name || '' });
        });

        setIsAttending(true);
        setEventData(prev => ({
          ...prev,
          attendees: (typeof prev.attendees === 'number' ? prev.attendees : 0) + 1
        }));
      }
    } catch (err) {
      console.error('Attendance update failed', err);
      if (err && err.message === 'EVENT_FULL') {
        alert('This event is full. You can no longer join.');
      } else {
        alert('Failed to update attendance.');
      }
    } finally {
    }
  };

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
              <EventMap coords={coords} label={eventData.name || 'Event location'} />
            </div>
            <img src={dividerImage} alt="divider"/>
            <h3>Information regarding the event</h3>
            <h4>Organiser: {eventData.organiserName || eventData.organiser || 'Unknown'}</h4>
            <h4>Type: {eventData.eventType || 'Not specified'}</h4>
            <p>{eventData.information}</p>
            <img src={dividerImage} alt="divider"/>

            <div>
              {hasCapacity ? (
                <p>
                  Attending: {attendees} / {capacity}
                  {remainingSpots === 0 ? ' (Full)' : ''}
                </p>
              ) : (
                <p>Attending: {attendees}</p>
              )}
              <button
                className={
                  isEventFull && !isAttending
                    ? 'attend-button full'
                    : isAttending
                      ? 'attend-button attending'
                      : 'attend-button'
                }
                onClick={handleAttendToggle}
                disabled={!isAttending && isEventFull}
                aria-pressed={isAttending}
              >
                {isAttending
                  ? 'Stop attending'
                  : isEventFull
                    ? 'Event Full'
                    : 'Attend Event'}
              </button>
            </div>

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
