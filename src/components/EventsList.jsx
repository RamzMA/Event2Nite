import { db } from '../firebase.js';
import React, { useEffect, useState } from 'react';

const EventsList = () => {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        const fetchEvents = async () => {
            const eventsCollection = db.collection('events');
            const snapshot = await eventsCollection.get();
            const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setEvents(eventsData);
        };

        fetchEvents();
    }, []);

    return (
        <div className="events-list">
            {events.map(event => (
                <div key={event.id} className="event-item">
                    <h2>{event.title}</h2>
                    <p>{event.description}</p>
                </div>
            ))}
        </div>
    );
};

export default EventsList;
