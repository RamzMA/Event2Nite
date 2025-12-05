import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Link } from 'react-router-dom';
import './FeaturedEvents.css';

function FeaturedEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedEvents = async () => {
      try {
        // Try with composite query first
        let q = query(
          collection(db, 'events'),
          where('permitted', '==', true),
          orderBy('capacity', 'desc'),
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
        
        // Sort by capacity client-side
        eventsList.sort((a, b) => (b.capacity || 0) - (a.capacity || 0));
        
        console.log('Featured events loaded:', eventsList.length);
        setEvents(eventsList);
      } catch (error) {
        console.error('Error fetching featured events:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedEvents();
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
      <div className="featured-section-container">
        <div className="featured-section-header">
          <h2 className="featured-section-title">🌟 Featured Events</h2>
        </div>
        <p className="featured-loading-text">Loading events...</p>
      </div>
    );
  }

  return (
    <div className="featured-section-container">
      <div className="featured-section-header">
        <h2 className="featured-section-title">🌟 Featured Events</h2>
        <Link to="/events" className="featured-view-all-link">View All →</Link>
      </div>
      
      {events.length === 0 ? (
        <p className="featured-no-events-text">No featured events available at the moment.</p>
      ) : (
        <div className="featured-events-grid">
          {events.map(event => (
            <Link to={`/details/${event.id}`} key={event.id} className="featured-event-card">
              <div className="featured-event-image">
                {event.imageUrl ? (
                  <img src={event.imageUrl} alt={event.name} />
                ) : (
                  <div className="featured-event-image-placeholder">
                    <span>📅</span>
                  </div>
                )}
                {event.capacity && (
                  <span className="featured-event-badge">{event.capacity} Capacity </span>
                )}
              </div>
              <div className="featured-event-info">
                <h3 className="featured-event-title">{event.name || 'Untitled Event'}</h3>
                <p className="featured-event-date">📅 {formatDate(event.date)}</p>
                {event.address && (
                  <p className="featured-event-location">📍 {event.address}</p>
                )}
                {event.type && (
                  <span className="featured-event-type-tag">{event.type}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default FeaturedEvents;