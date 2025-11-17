import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import './EventsApproval.css';

function EventsApproval() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUnpermittedEvents = async () => {
            try {
                const q = query(collection(db, 'events'), where('permitted', '==', false));
                const querySnapshot = await getDocs(q);
                const eventsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setEvents(eventsList);
            } catch (error) {
                console.error('Error fetching events:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUnpermittedEvents();
    }, []);

    if (loading) {
        return <div className="events-approval">Loading...</div>;
    }

    return (
        <div className="events-approval">
            <h2>Events Approval</h2>
            {events.length === 0 ? (
                <p>No events pending approval.</p>
            ) : (
                <div className="events-list-admin">
                    {events.map(event => (
                        <div key={event.id} className="event-item-admin">
                            <div className="event-content">
                                <h3>{event.title || 'No Title'}</h3>
                                <p>{event.description || 'No Description'}</p>
                            </div>
                            <div className="event-actions">
                                <button className="btn-visit" onClick={() => navigate(`/details/${event.id}`)}>Visit</button>
                                <button className="btn-approve">Approve</button>
                                <button className="btn-deny">Deny</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default EventsApproval;