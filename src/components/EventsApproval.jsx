import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import './EventsApproval.css';

function EventsApproval() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState(null);
    const [selectedEventId, setSelectedEventId] = useState(null);
    const [visitedEvents, setVisitedEvents] = useState([]);
    const [recentAction, setRecentAction] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedDetailsEvent, setSelectedDetailsEvent] = useState(null);
    const navigate = useNavigate();

    const handleApprove = async (eventId) => {
        const event = events.find(e => e.id === eventId);
        if (!event) return;
        setEvents(events.filter(event => event.id !== eventId));
        const timeoutId = setTimeout(async () => {
            try {
                const eventRef = doc(db, 'events', eventId);
                await updateDoc(eventRef, { permitted: true });
                setRecentAction(null);
            } catch (error) {
                console.error('Error approving event:', error);
            }
        }, 5000);
        setRecentAction({ type: 'approve', id: eventId, data: event, timeoutId });
    };

    const handleDeny = async (eventId) => {
        const event = events.find(e => e.id === eventId);
        if (!event) return;
        setEvents(events.filter(event => event.id !== eventId));
        const timeoutId = setTimeout(async () => {
            try {
                const eventRef = doc(db, 'events', eventId);
                await deleteDoc(eventRef);
                setRecentAction(null);
            } catch (error) {
                console.error('Error deleting event:', error);
            }
        }, 5000);
        setRecentAction({ type: 'deny', id: eventId, data: event, timeoutId });
    };

    const confirmApprove = (eventId) => {
        setSelectedEventId(eventId);
        setModalType('approve');
        setShowModal(true);
    };

    const confirmDeny = (eventId) => {
        setSelectedEventId(eventId);
        setModalType('deny');
        setShowModal(true);
    };

    const handleConfirm = () => {
        if (selectedEventId) {
            if (modalType === 'approve') {
                handleApprove(selectedEventId);
            } else if (modalType === 'deny') {
                handleDeny(selectedEventId);
            }
        }
        setShowModal(false);
        setSelectedEventId(null);
        setModalType(null);
    };

    const handleCancel = () => {
        setShowModal(false);
        setSelectedEventId(null);
        setModalType(null);
    };

    const handleUndo = () => {
        if (recentAction) {
            clearTimeout(recentAction.timeoutId);
            setEvents([...events, recentAction.data]);
            setRecentAction(null);
        }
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
            {recentAction && (
                <div className="undo-message">
                    {recentAction.type === 'approve' ? 'Approved' : 'Denied'} "{recentAction.data.name || 'Event'}". <button className="btn-undo" onClick={handleUndo}>Undo</button>
                </div>
            )}
            {events.length === 0 && !recentAction ? (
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
                                <button className="btn-visit" onClick={() => { 
                                    if (!visitedEvents.includes(event.id)) {
                                        setVisitedEvents([...visitedEvents, event.id]);
                                    }
                                    setSelectedDetailsEvent(event); 
                                    setShowDetailsModal(true); 
                                }}>Visit</button>
                                <button className="btn-approve" onClick={() => confirmApprove(event.id)} disabled={!visitedEvents.includes(event.id)}>Approve</button>
                                <button className="btn-deny" onClick={() => confirmDeny(event.id)} disabled={!visitedEvents.includes(event.id)}>Deny</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <p>{modalType === 'approve' ? 'Are you sure you want to approve this event? You can undo within 5 seconds.' : 'Are you sure you want to deny this event? This will delete the event, but you can undo within 5 seconds.'}</p>
                        <div className="modal-actions">
                            <button className="btn-confirm" onClick={handleConfirm}>Yes</button>
                            <button className="btn-cancel" onClick={handleCancel}>No</button>
                        </div>
                    </div>
                </div>
            )}
            {showDetailsModal && selectedDetailsEvent && (
                <div className="modal-overlay">
                    <div className="modal details-modal">
                        <h3>{selectedDetailsEvent.name || 'Event Details'}</h3>
                        <img src="/src/assets/divider.png" alt="divider" className="modal-divider"/>
                        <h4>{selectedDetailsEvent.date ? new Date(selectedDetailsEvent.date.toDate ? selectedDetailsEvent.date.toDate() : selectedDetailsEvent.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'No date'}</h4>
                        <h4>{selectedDetailsEvent.date ? new Date(selectedDetailsEvent.date.toDate ? selectedDetailsEvent.date.toDate() : selectedDetailsEvent.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : 'No time'}</h4>
                        <h4>{selectedDetailsEvent.address || selectedDetailsEvent.location || 'No location'}</h4>
                        <p>Map here</p>
                        <img src="/src/assets/divider.png" alt="divider" className="modal-divider"/>
                        <h4>Information regarding the event</h4>
                        <p><strong>Organiser:</strong> {selectedDetailsEvent.organiser || 'No organiser'}</p>
                        <p><strong>Genre:</strong> {selectedDetailsEvent.genre || 'No genre'}</p>
                        <p>{selectedDetailsEvent.description || selectedDetailsEvent.type || 'No information'}</p>
                        <img src="/src/assets/divider.png" alt="divider" className="modal-divider"/>
                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={() => { setShowDetailsModal(false); setSelectedDetailsEvent(null); }}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EventsApproval;