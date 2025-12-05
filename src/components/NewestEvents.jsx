import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Link } from 'react-router-dom';
import './NewestEvents.css';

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
          limit(3)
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
            limit(3)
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
      <div className="newest-section-container">
        <div className="newest-section-header">
          <h2 className="newest-section-title">✨ Newest Events</h2>
        </div>
        <p className="newest-loading-text">Loading events...</p>
      </div>
    );
  }

  return (
    <div className="newest-section-container">
      <div className="newest-section-header">
        <h2 className="newest-section-title">✨ Newest Events</h2>
        <Link to="/events" className="newest-view-all-link">View All →</Link>
      </div>
      
      {events.length === 0 ? (
        <p className="newest-no-events-text">No new events available at the moment.</p>
      ) : (
        <div className="newest-events-grid">
          {events.map(event => (
            <Link to={`/details/${event.id}`} key={event.id} className="newest-event-card">
              <div className="newest-event-image">
                {event.imageUrl ? (
                  <img src={event.imageUrl} alt={event.name} />
                ) : (
                  <div className="newest-event-image-placeholder">
                    <span>📅</span>
                  </div>
                )}
                <span className="newest-event-badge">NEW</span>
              </div>
              <div className="newest-event-info">
                <h3 className="newest-event-title">{event.name || 'Untitled Event'}</h3>
                <p className="newest-event-date">📅 {formatDate(event.date)}</p>
                {event.address && (
                  <p className="newest-event-location">📍 {event.address}</p>
                )}
                {event.type && (
                  <span className="newest-event-type-tag">{event.type}</span>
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