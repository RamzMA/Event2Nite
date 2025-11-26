import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import "./managerEvents.css";

import { collection, onSnapshot, orderBy, query, deleteDoc, doc, where } from "firebase/firestore";
import { db, auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import Footer from "../components/Footer";

/* Helper: convert Firestore Timestamp or other values to JS Date */
function toDate(val) {
  if (!val) return null;
  if (typeof val?.toDate === "function") return val.toDate();
  return new Date(val);
}

/* ManagerEvents component: list and manage events */
function ManagerEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    // Check authentication and manager status
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      setCurrentUser(user);
    });

    return () => unsubAuth();
  }, [navigate]);

  useEffect(() => {
    if (!currentUser) return;

    // Query events created by this manager only
    const q = query(
      collection(db, "events"),
      where("managerId", "==", currentUser.uid),
      orderBy("date", "desc")
    );
    
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setEvents(list);
        setLoading(false);
      },
      (e) => {
        setErr(e.message || "Failed to load events.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, [currentUser]);

  // Delete event handler
  const handleDelete = async (eventId, eventName) => {
    if (window.confirm(`Are you sure you want to delete "${eventName}"? This action cannot be undone.`)) {
      try {
        await deleteDoc(doc(db, "events", eventId));
      } catch (error) {
        setErr(error.message || "Failed to delete event.");
      }
    }
  };

  // Don't render anything while checking auth
  if (!currentUser) {
    return null;
  }

  
  return (
    <>
      {/* Top navigation */}
      <NavBar current="managerEvents" />
      <div className="page">
        {/* Header with title and create action */}
        <div className="header">
          <h1>Manager Events</h1>
          <button className="btn btn-primary" onClick={() => navigate("/create-event")}>
            + Create Event
          </button>
        </div>

        {/* Error and loading indicators */}
        {err && <div className="error">{err}</div>}
        {loading && <p>Loading…</p>}

        {/* Empty state when there are no events */}
        {!loading && events.length === 0 && (
          <div className="empty">
            <p>No events yet.</p>
            <button className="btn btn-secondary" onClick={() => navigate("/create-event")}>
              Create your first event
            </button>
          </div>
        )}

        {/* Events grid: map each event to a card */}
        <div className="grid">
          {events.map((e) => {
            const when = toDate(e.date);
            let status = 'pending';
            if (e.permitted === true) {
              status = 'allowed';
            } else if (e.permitted === false) {
              status = 'denied';
            }
            
            return (
              <div key={e.id} className="event-card">
              <div className="card-image-placeholder">
                {e.imageUrl ? (
                <img
                  src={e.imageUrl}
                  alt={e.name || "Event image"}
                  className="card-image"
                  onError={(ev) => (ev.currentTarget.src = "/default-event.png")}
                />
                ) : (
                <div className="card-image-empty">No image</div>
                )}
              </div>

              <div className="card-content">
                <div className="title-row">
                <h2 className="title">{e.name || "(Untitled Event)"}</h2>
                <span className={`status-indicator status-${status}`} title={status}></span>
                </div>

                <div className="meta">{when ? when.toLocaleString() : "No date set"}
                {e.address ? ` • ${e.address}` : ""}
                </div>

                {e.description && <p className="desc">{e.description}</p>}
              </div>

              <div className="card-actions">
                <button 
                className="btn btn-edit" 
                onClick={() => navigate(`/create-event?id=${e.id}`)}
                >
                Edit
                </button>
                <button 
                className="btn btn-delete" 
                onClick={() => handleDelete(e.id, e.name)}
                >
                Delete
                </button>
              </div>
              </div>
            );
          })}
        </div>
      </div>
      <Footer />
    </>
  );
}

export default ManagerEvents;
