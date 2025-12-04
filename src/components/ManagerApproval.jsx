import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, doc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import './ManagerApproval.css';

function ManagerApproval() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState(null);
    const [selectedRequestId, setSelectedRequestId] = useState(null);
    const [visitedRequests, setVisitedRequests] = useState([]);
    const [recentAction, setRecentAction] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedDetailsRequest, setSelectedDetailsRequest] = useState(null);

    const handleApprove = async (requestId) => {
        const request = requests.find(r => r.id === requestId);
        if (!request) return;
        setRequests(requests.filter(request => request.id !== requestId));
        const timeoutId = setTimeout(async () => {
            try {
                await addDoc(collection(db, 'managerPriv'), { 
                    email: request.email,
                    name: request.name,
                    organiserName: request.organiserName
                });
                await deleteDoc(doc(db, 'managerRequest', requestId));
                setRecentAction(null);
            } catch (error) {
            }
        }, 5000);
        setRecentAction({ type: 'approve', id: requestId, data: request, timeoutId });
    };

    const handleDeny = async (requestId) => {
        const request = requests.find(r => r.id === requestId);
        if (!request) return;
        setRequests(requests.filter(request => request.id !== requestId));
        const timeoutId = setTimeout(async () => {
            try {
                await deleteDoc(doc(db, 'managerRequest', requestId));
                setRecentAction(null);
            } catch (error) {
            }
        }, 5000);
        setRecentAction({ type: 'deny', id: requestId, data: request, timeoutId });
    };

    const confirmApprove = (requestId) => {
        setSelectedRequestId(requestId);
        setModalType('approve');
        setShowModal(true);
    };

    const confirmDeny = (requestId) => {
        setSelectedRequestId(requestId);
        setModalType('deny');
        setShowModal(true);
    };

    const handleConfirm = () => {
        if (selectedRequestId) {
            if (modalType === 'approve') {
                handleApprove(selectedRequestId);
            } else if (modalType === 'deny') {
                handleDeny(selectedRequestId);
            }
        }
        setShowModal(false);
        setSelectedRequestId(null);
        setModalType(null);
    };

    const handleCancel = () => {
        setShowModal(false);
        setSelectedRequestId(null);
        setModalType(null);
    };

    const handleUndo = () => {
        if (recentAction) {
            clearTimeout(recentAction.timeoutId);
            setRequests([...requests, recentAction.data]);
            setRecentAction(null);
        }
    };

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const snapshot = await getDocs(collection(db, 'managerRequest'));
                const requestsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setRequests(requestsList);
            } catch (error) {
            } finally {
                setLoading(false);
            }
        };

        fetchRequests();
    }, []);

    if (loading) {
        return <div className="manager-approval">Loading...</div>;
    }

    return (
        <div className="manager-approval">
            {recentAction && (
                <div className="undo-message">
                    {recentAction.type === 'approve' ? 'Approved' : 'Denied'} request for "{recentAction.data.email}". <button className="btn-undo" onClick={handleUndo}>Undo</button>
                </div>
            )}
            {requests.length === 0 && !recentAction ? (
                <p>No manager requests pending approval.</p>
            ) : (
                <div className="requests-list-admin">
                    {requests.map(request => (
                        <div key={request.id} className="request-item-admin">
                            <div className="request-content">
                                <h3>{request.name || 'Unnamed'} — {request.email}</h3>
                                <p>{request.reason}</p>
                            </div>
                            <div className="request-actions">
                                <button className="btn-visit" onClick={() => { 
                                    if (!visitedRequests.includes(request.id)) {
                                        setVisitedRequests([...visitedRequests, request.id]);
                                    }
                                    setSelectedDetailsRequest(request); 
                                    setShowDetailsModal(true); 
                                }}>Visit</button>
                                <button className="btn-approve" onClick={() => confirmApprove(request.id)} disabled={!visitedRequests.includes(request.id)}>Approve</button>
                                <button className="btn-deny" onClick={() => confirmDeny(request.id)} disabled={!visitedRequests.includes(request.id)}>Deny</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        {(() => {
                            const request = requests.find(r => r.id === selectedRequestId);
                            return (
                                <>
                                    <h3>{modalType === 'approve' ? 'Approve Manager Request' : 'Deny Manager Request'}</h3>
                                    {request && (
                                        <div style={{ margin: '1rem 0', textAlign: 'left' }}>
                                            <p><strong>Name:</strong> {request.name || 'Unnamed'}</p>
                                            <p><strong>Organiser Name:</strong> {request.organiserName || 'Not provided'}</p>
                                            <p><strong>Email:</strong> {request.email}</p>
                                        </div>
                                    )}
                                    <p>{modalType === 'approve' ? 'Are you sure you want to approve this manager request? You can undo within 5 seconds.' : 'Are you sure you want to deny this manager request? This will delete the request, but you can undo within 5 seconds.'}</p>
                                </>
                            );
                        })()}
                        <div className="modal-actions">
                            <button className="btn-confirm" onClick={handleConfirm}>Yes</button>
                            <button className="btn-cancel" onClick={handleCancel}>No</button>
                        </div>
                    </div>
                </div>
            )}
            {showDetailsModal && selectedDetailsRequest && (
                <div className="modal-overlay">
                    <div className="modal details-modal">
                        <h3>Manager Request Details</h3>
                        <img src="/src/assets/divider.png" alt="divider" className="modal-divider"/>
                        <div style={{ marginBottom: '1rem' }}>
                            <h4>Name: {selectedDetailsRequest.name || 'Unnamed'}</h4>
                            <h4>Organiser Name: {selectedDetailsRequest.organiserName || 'Not provided'}</h4>
                            <h4>Email: {selectedDetailsRequest.email}</h4>
                        </div>
                        <p><strong>Reason:</strong> {selectedDetailsRequest.reason}</p>
                        <img src="/src/assets/divider.png" alt="divider" className="modal-divider"/>
                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={() => { setShowDetailsModal(false); setSelectedDetailsRequest(null); }}>Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManagerApproval;
