import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Link } from 'react-router-dom';
import './EventSection.css';

function NewestEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewestEvents = async () => {
      try {
        // Try with composite query first
        let q = query(
          collection(db, 'events'),
          where('permitted', '==', true),
          orderBy('createdAt', 'desc'),
          limit(6)
        );
        
        let querySnapshot;
        try {
          querySnapshot = await getDocs(q);
        } catch (indexError) {
          console.warn('Composite query failed, trying simpler query:', indexError);
          // Fallback to simpler query without orderBy
          q = query(
            collection(db, 'events'),
            where('permitted', '==', true),
            limit(6)
          );
          querySnapshot = await getDocs(q);
        }
        
        const eventsList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Sort by createdAt client-side
        eventsList.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
          return dateB - dateA;
        });
        
        console.log('Newest events loaded:', eventsList.length);
        setEvents(eventsList);
      } catch (error) {
        console.error('Error fetching newest events:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNewestEvents();
  }, []);

  const formatDate = (date) => {
    if (!date) return 'TBA';
    const dateObj = date.toDate ? date.toDate() : new Date(date);
    return dateObj.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="section-box">
        <h2 className="section-title">✨ Newest Events</h2>
        <p className="loading-text">Loading events...</p>
      </div>
    );
  }

  return (
    <div className="section-container">
      <div className="section-header">
        <h2 className="section-main-title">✨ Newest Events</h2>
        <Link to="/events" className="view-all-link">View All →</Link>
      </div>
      
      {events.length === 0 ? (
        <div className="section-box">
          <p className="no-events-text">No new events available at the moment.</p>
        </div>
      ) : (
        <div className="events-grid">
          {events.map(event => (
            <Link to={`/events/${event.id}`} key={event.id} className="event-card">
              <div className="event-image">
                {event.imageUrl ? (
                  <img src={event.imageUrl} alt={event.name} />
                ) : (
                  <div className="event-image-placeholder">
                    <span>📅</span>
                  </div>
                )}
                <span className="event-badge new-badge">NEW</span>
              </div>
              <div className="event-info">
                <h3 className="event-title">{event.name || 'Untitled Event'}</h3>
                <p className="event-date">📅 {formatDate(event.date)}</p>
                {event.address && (
                  <p className="event-location">📍 {event.address}</p>
                )}
                {event.type && (
                  <span className="event-type-tag">{event.type}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default NewestEvents;