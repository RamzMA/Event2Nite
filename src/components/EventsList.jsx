import { db } from '../firebase.js';
import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import './EventsList.css';
import { Link } from 'react-router-dom';
import eventCardImage from '../assets/placeholder-image.jpg';

const EventsList = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const snapshot = await getDocs(collection(db, 'events'));
                setEvents(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
            } catch (e) {
                console.error('Failed to load events:', e);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, []);

    if (loading) return <div className="events-list">Loading events…</div>;

    const formatDate = (v) => v ? (typeof v?.toDate === 'function' ? v.toDate() : new Date(v)).toLocaleString() : '';

    return (
        <div className="events-list">
            {events.length === 0 ? (
                <div className="no-events">No events found.</div>
            ) : (
                events.map(event => (
                    <div key={event.id} className="event-item">
                        <div className="event-content">
                            <h2>{event.name || event.title || 'Untitled Event'}</h2>
                            <p>
                                <strong>Organiser:</strong> {event.organiser || 'Unknown'}
                            </p>
                            {event.genre && (
                                <p>
                                    <strong>Genre:</strong> {event.genre}
                                </p>
                            )}
                            {event.type && (
                                <p>
                                    <strong>Type:</strong> {event.type}
                                </p>
                            )}
                            {event.attendees != null && (
                                <p>
                                    <strong>Attendees:</strong> {event.attendees}
                                </p>
                            )}
                            {event.address && (
                                <p>
                                    <strong>Address:</strong> {event.address}
                                </p>
                            )}
                            {event.date && (
                                <p>
                                    <strong>Date:</strong> {formatDate(event.date)}
                                </p>
                            )}
                        </div>
                        <div className="event-image">
                            <img src={event.imageUrl || eventCardImage} alt={(event.name || 'Event') + ' image'} />
                            <Link to={`/events/${event.id}`} className="view-link" aria-label={`View event ${event.name || event.title || ''}`}>
                                View
                            </Link>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default EventsList;
