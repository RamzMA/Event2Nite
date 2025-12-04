import { db } from '../firebase.js';
import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where} from 'firebase/firestore';
import './EventsList.css';
import { Link } from 'react-router-dom';
import eventCardImage from '../assets/placeholder-image.jpg';

const EventsList = ({ filters = { sort: 'date-asc', category: 'all' } }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [managerData, setManagerData] = useState({});

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const snapshot = await getDocs(query(collection(db, 'events'), where('permitted', '==', true)));
                setEvents(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
                
                // Fetch manager data from managerPriv
                const managerSnapshot = await getDocs(collection(db, 'managerPriv'));
                const managerMap = {};
                managerSnapshot.docs.forEach(doc => {
                    const data = doc.data();
                    if (data.email) {
                        managerMap[data.email] = {
                            name: data.name,
                            organiserName: data.organiserName
                        };
                    }
                });
                setManagerData(managerMap);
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

    const toMs = (d) => {
        if (!d) return Number.POSITIVE_INFINITY
        try {
            if (typeof d?.toDate === 'function') return d.toDate().getTime()
            return new Date(d).getTime()
        } catch {
            return Number.POSITIVE_INFINITY
        }
    }

    const normalizedCategory = String(filters?.category || 'all').toLowerCase()

    const filtered = events.filter(e => {
        if (normalizedCategory === 'all') return true
        const g = String(e.genre || '').toLowerCase()
        const t = String(e.type || '').toLowerCase()
        return g === normalizedCategory || t === normalizedCategory
    })

    const sorted = [...filtered].sort((a, b) => {
        const sort = filters?.sort || 'date-asc'
        if (sort === 'attendees-desc' || sort === 'attendees-asc') {
            const av = Number(a.attendees ?? -Infinity)
            const bv = Number(b.attendees ?? -Infinity)
            return sort === 'attendees-desc' ? (bv - av) : (av - bv)
        }
        const am = toMs(a.date)
        const bm = toMs(b.date)
        return sort === 'date-desc' ? (bm - am) : (am - bm)
    })

    return (
        <div className="events-list">
            {sorted.length === 0 ? (
                <div className="no-events">No events found.</div>
            ) : (
                sorted.map(event => (
                    <div key={event.id} className="event-item">
                        <div className="event-content">
                            <h2>{event.name || event.title || 'Untitled Event'}</h2>
                            <p>
                                <strong>Organiser:</strong> {managerData[event.managerEmail]?.organiserName || event.organiser || 'Unknown'}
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
                            <Link to={`/details/${event.id}`} className="view-link" aria-label={`View event ${event.name || event.title || ''}`}>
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
