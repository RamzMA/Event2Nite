import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { getFirestore, collection, getDocs, doc, getDoc, deleteDoc, runTransaction } from 'firebase/firestore';
import { Link, useNavigate } from 'react-router-dom';
import './myEvents.css';
import { app } from '../firebase';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';

const db = getFirestore(app);

export default function MyEvents() {
  const { user, loading } = useAuth();
  const [attending, setAttending] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setAttending([]);
      setLoadingList(false);
      return;
    }

    let mounted = true;
    async function fetchAttending() {
      setLoadingList(true);
      try {
        const col = collection(db, 'users', user.uid, 'attending');
        const snap = await getDocs(col);
        const items = [];
        for (const d of snap.docs) {
          const { eventId } = d.data();
          if (!eventId) continue;
          const eDoc = await getDoc(doc(db, 'events', eventId));
          if (!eDoc.exists()) continue;
          items.push({ id: eventId, ...eDoc.data() });
        }
        if (mounted) setAttending(items);
      } catch (e) {
        console.error('Failed to load my events', e);
      } finally {
        if (mounted) setLoadingList(false);
      }
    }

    fetchAttending();
    return () => { mounted = false };
  }, [user, loading]);

  const handleCancel = async (eventId) => {
    if (!user) return;
    try {
      await runTransaction(db, async (t) => {
        const eRef = doc(db, 'events', eventId);
        const eSnap = await t.get(eRef);
        if (!eSnap.exists()) return;
        const curr = Number(eSnap.data().attendees ?? 0);
        t.update(eRef, { attendees: Math.max(0, curr - 1) });
        const attendRef = doc(db, 'users', user.uid, 'attending', eventId);
        t.delete(attendRef);
      });
      setAttending(prev => prev.filter(p => p.id !== eventId));
    } catch (e) {
      console.error('Failed to cancel attendance', e);
      alert('Failed to cancel attendance');
    }
  };

  if (loadingList) return <div className="my-events">Loading your events…</div>;
  if (!user) return <div className="my-events">Please log in to view your events.</div>;

  return (
    <div className="my-events-page">
      <NavBar />
      <div className="my-events-content">
        <div className="my-events">
      <h1>My Events</h1>
      {attending.length === 0 ? (
        <p className="empty">You are not attending any events.</p>
      ) : (
        <div className="my-events-grid">
          {attending.map(ev => (
            <div className="my-event-card" key={ev.id}>
              <div className="my-event-media" style={{backgroundImage: `url(${ev.imageUrl || ''})`}} />
              <div className="my-event-body">
                <h3>{ev.name || ev.title || 'Untitled'}</h3>
                <p className="muted small">{ev.address || ev.location || ''}</p>
                <div className="actions">
                  <Link to={`/details/${ev.id}`} className="btn">Open</Link>
                  <button className="btn btn-danger" onClick={() => handleCancel(ev.id)}>Cancel</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
