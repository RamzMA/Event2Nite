import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import "./managerEvents.css";

import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";

/* Helper: convert Firestore Timestamp or other values to JS Date */
function toDate(val) {
  if (!val) return null;
  if (typeof val?.toDate === "function") return val.toDate();
  return new Date(val);
}

/* ManagerEvents component: list and manage events */
function ManagerEvents() {
  // Local state: events list, loading flag, and error message
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const navigate = useNavigate();
  
  useEffect(() => {
    const q = query(collection(db, "events"), orderBy("date", "desc"));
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
  }, []);

  /* Render: navigation, header + create button, status messages, and grid of event cards */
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
                <div className="title-row">
                  <h2 className="title">{e.name || "(Untitled Event)"}</h2>
                  <span className={`status-indicator status-${status}`} title={status}></span>
                </div>


                <div className="meta">{when ? when.toLocaleString() : "No date set"}
                  {e.address ? ` • ${e.address}` : ""}
                </div>
                {e.description && <p className="desc">{e.description}</p>}

                <button className="btn btn-secondary" onClick={() => navigate(`/manage-event/${e.id}`)}>
                  Edit event
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default ManagerEvents;
