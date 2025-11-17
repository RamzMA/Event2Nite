import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import './EventsApproval.css';

function EventsApproval() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedEventId, setSelectedEventId] = useState(null);
    const navigate = useNavigate();

    const handleApprove = async (eventId) => {
        try {
            const eventRef = doc(db, 'events', eventId);
            await updateDoc(eventRef, { permitted: true });
            setEvents(events.filter(event => event.id !== eventId));
        } catch (error) {
            console.error('Error approving event:', error);
        }
    };

    const confirmApprove = (eventId) => {
        setSelectedEventId(eventId);
        setShowModal(true);
    };

    const handleConfirm = () => {
        if (selectedEventId) {
            handleApprove(selectedEventId);
        }
        setShowModal(false);
        setSelectedEventId(null);
    };

    const handleCancel = () => {
        setShowModal(false);
        setSelectedEventId(null);
    };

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
                                <h3>{event.name || 'No Title'}</h3>
                                <p>{event.description || 'No Description'}</p>
                            </div>
                            <div className="event-actions">
                                <button className="btn-visit" onClick={() => navigate(`/details/${event.id}`)}>Visit</button>
                                <button className="btn-approve" onClick={() => confirmApprove(event.id)}>Approve</button>
                                <button className="btn-deny">Deny</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <p>Are you sure you want to approve this event?</p>
                        <div className="modal-actions">
                            <button className="btn-confirm" onClick={handleConfirm}>Yes</button>
                            <button className="btn-cancel" onClick={handleCancel}>No</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EventsApproval;