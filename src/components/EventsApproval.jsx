import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import './EventsApproval.css';
import EventMap from './EventMap';
const toDate = (val) => {
    if (!val) return null;
    if (typeof val?.toDate === 'function') return val.toDate();
    return new Date(val);
};

const formatDate = (value, opts) => {
    const date = toDate(value);
    if (!date || Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString(undefined, opts || { year: 'numeric', month: 'long', day: 'numeric' });
};

const formatDateTime = (value) => {
    const date = toDate(value);
    if (!date || Number.isNaN(date.getTime())) return null;
    return date.toLocaleString();
};

const useCoords = (event) => {
    return useMemo(() => {
        if (!event) return null;
        const rawCoords = event.coords;
        if (Array.isArray(rawCoords) && rawCoords.length === 2) {
            const [lat, lng] = rawCoords.map(Number);
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
                return [lat, lng];
            }
        }

        if (typeof rawCoords === 'string') {
            const parts = rawCoords.split(/[\s,]+/).map((p) => p.trim()).filter(Boolean);
            if (parts.length >= 2) {
                const lat = parseFloat(parts[0]);
                const lng = parseFloat(parts[1]);
                if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
                    return [lat, lng];
                }
            }
        }

        if (event.latitude != null && event.longitude != null) {
            const lat = Number(event.latitude);
            const lng = Number(event.longitude);
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
                return [lat, lng];
            }
        }

        return null;
    }, [event]);
};

function EventDetailsMap({ event }) {
    const coords = useCoords(event);
    if (!coords) {
        return <p className="modal-map-fallback">Map not available (no coordinates).</p>;
    }
    return (
        <div className="modal-map">
            <EventMap coords={coords} label={event?.name || 'Event location'} height={260} />
        </div>
    );
}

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
    const [managerData, setManagerData] = useState({});
    const navigate = useNavigate();

    const selectedEventDate = selectedDetailsEvent ? toDate(selectedDetailsEvent.date) : null;
    const selectedEventDateLabel = selectedEventDate
        ? selectedEventDate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
        : 'No date';
    const selectedEventTimeLabel = selectedEventDate
        ? selectedEventDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
        : 'No time';
    const capacityLabel = selectedDetailsEvent?.capacity ?? 'Not specified';
    const attendeesLabel = selectedDetailsEvent?.attendees ?? 0;
    const managerEmail = selectedDetailsEvent?.managerEmail || 'Unknown';
    const managerId = selectedDetailsEvent?.managerId || 'Unknown';
    const organiserNameLabel = managerData[managerEmail]?.organiserName || selectedDetailsEvent?.organiser || 'Unknown';
    const permittedLabel = selectedDetailsEvent?.permitted === true
        ? 'Approved'
        : selectedDetailsEvent?.permitted === false
            ? 'Denied'
            : 'Pending';
    const createdAtLabel = selectedDetailsEvent ? formatDateTime(selectedDetailsEvent.createdAt) : null;
    const updatedAtLabel = selectedDetailsEvent ? formatDateTime(selectedDetailsEvent.updatedAt) : null;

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
                        <div className="modal-field-grid">
                            <div>
                                <h4>Date</h4>
                                <p>{selectedEventDateLabel}</p>
                            </div>
                            <div>
                                <h4>Time</h4>
                                <p>{selectedEventTimeLabel}</p>
                            </div>
                            <div>
                                <h4>Location</h4>
                                <p>{selectedDetailsEvent.address || selectedDetailsEvent.location || 'No location'}</p>
                            </div>
                            <div>
                                <h4>Capacity</h4>
                                <p>{capacityLabel}</p>
                            </div>
                            <div>
                                <h4>Attendees</h4>
                                <p>{attendeesLabel}</p>
                            </div>
                            <div>
                                <h4>Permitted Status</h4>
                                <p>{permittedLabel}</p>
                            </div>
                            <div>
                                <h4>Manager Email</h4>
                                <p>{managerEmail}</p>
                            </div>
                            <div>
                                <h4>Manager ID</h4>
                                <p className="modal-code">{managerId}</p>
                            </div>
                            <div>
                                <h4>Created At</h4>
                                <p>{createdAtLabel || '—'}</p>
                            </div>
                            <div>
                                <h4>Updated At</h4>
                                <p>{updatedAtLabel || '—'}</p>
                            </div>
                        </div>
                        <EventDetailsMap event={selectedDetailsEvent} />
                        <img src="/src/assets/divider.png" alt="divider" className="modal-divider"/>
                        <h4>Information regarding the event</h4>
                        <p><strong>Organiser:</strong> {organiserNameLabel}</p>
                        <p><strong>Type:</strong> {selectedDetailsEvent.type || selectedDetailsEvent.genre || 'No type specified'}</p>
                        <p>{selectedDetailsEvent.description || 'No information'}</p>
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