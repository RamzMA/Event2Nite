import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, getDocs, query, where } from "firebase/firestore";
import { app, db } from "../firebase.js";
import { useAuth } from "../auth/AuthContext";
import "./managerRequest.css";
import NavBar from "../components/NavBar.jsx";
import Footer from "../components/Footer.jsx";

function ManagerRequestPage() {
    const { user, loading } = useAuth() || {};
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [organiserName, setOrganiserName] = useState("");
    const [email, setEmail] = useState("");
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);
    const [existingRequest, setExistingRequest] = useState(null);
    const [checking, setChecking] = useState(true);
    const [isManager, setIsManager] = useState(false);

    useEffect(() => {
        // If not authenticated, redirect to login
        if (!loading && !user) {
            navigate("/login");
            return;
        }
        // Pre-fill fields when user is available
        if (user) {
            setName(user.displayName || "");
            setEmail(user.email || "");
            // Check if a request already exists for this email
            (async () => {
                try {
                    setChecking(true);
                    const q = query(collection(db, "managerRequest"), where("email", "==", user.email));
                    const snap = await getDocs(q);
                    if (!snap.empty) {
                        const docData = snap.docs[0].data();
                        setExistingRequest(docData);
                        setName(docData.name || user.displayName || "");
                        setOrganiserName(docData.organiserName || "");
                        setEmail(docData.email || user.email || "");
                        setReason(docData.reason || "");
                        setMessage({ type: "success", text: "You already submitted a request. Editing is disabled." });
                    } else {
                        setExistingRequest(null);
                    }

                    // Check if the user is already in managerPriv allowlist
                    const mQ = query(collection(db, "managerPriv"), where("email", "==", user.email));
                    const mSnap = await getDocs(mQ);
                    if (!mSnap.empty) {
                        setIsManager(true);
                        setMessage({ type: "success", text: "You already have manager access." });
                    } else {
                        setIsManager(false);
                    }
                } catch (err) {
                    console.error("Failed to check existing manager request:", err);
                } finally {
                    setChecking(false);
                }
            })();
        }
    }, [user, loading, navigate]);

    const validate = () => {
        if (!name.trim()) return "Please enter your name.";
        if (!organiserName.trim()) return "Please enter an organiser name.";
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) return "Please enter a valid email.";
        if (!reason.trim()) return "Please provide a reason.";
        return null;
    };

    const submitRequest = async (e) => {
        e && e.preventDefault();
        const err = validate();
        if (err) {
            setMessage({ type: "error", text: err });
            return;
        }

        setSubmitting(true);
        setMessage(null);

        try {
            await addDoc(collection(db, "managerRequest"), {
                name: name.trim(),
                organiserName: organiserName.trim(),
                email: email.trim(),
                reason: reason.trim(),
            });
        } catch (fireErr) {
           
            console.error("Failed to save manager request:", fireErr);
        }

        setSubmitting(false);
        setMessage({ type: "success", text: "Request sent! Redirecting to home page." });
            setTimeout(() => navigate("/"), 2500);
    };

    return (
        <>
            <NavBar />
            <div className="manager-request-page">
            <div className="request-card">
                <h2>Request Manager Access</h2>
                <p className="helper">Fill out the form below to request manager privileges. An email will be prepared to send to the administrator.</p>

                {checking && (
                    <div className="form-message success">Loading your request status...</div>
                )}
                {message && !checking && (
                    <div className={`form-message ${message.type === "error" ? "error" : "success"}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={submitRequest} className="request-form" noValidate>
                    <label>
                        Name
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            readOnly={!!existingRequest}
                            placeholder="Your full name"
                            required
                            disabled={checking}
                        />
                    </label>

                    <label>
                        Organiser Name
                        <input
                            type="text"
                            value={organiserName}
                            onChange={(e) => setOrganiserName(e.target.value)}
                            readOnly={!!existingRequest}
                            placeholder="The name that will appear as organiser on events"
                            required
                            disabled={checking}
                        />
                    </label>

                    <label>
                        Email
                        <input
                            type="email"
                            value={email}
                            readOnly
                            placeholder="you@example.com"
                            required
                            disabled={checking}
                        />
                    </label>

                    <label>
                        Why should you get manager access?
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            readOnly={!!existingRequest}
                            placeholder="Explain why you should be granted manager privileges..."
                            rows={6}
                            required
                            disabled={checking}
                        />
                    </label>

                    <div className="actions">
                        <button type="submit" className="primary" disabled={checking || submitting || !!existingRequest || isManager}>
                            {checking ? "Checking..." : submitting ? "Preparing..." : isManager ? "Already Manager" : existingRequest ? "Request Exists" : "Send Request"}
                        </button>
                        <button
                            type="button"
                            className="secondary"
                            onClick={() => navigate(-1)}
                        >
                            Cancel
                        </button>
                    </div>
                </form>

                <small className="note">This sends a request to admins for approval to post and delete personal content.</small>
                </div>
            </div>
            <Footer />
        </>
    );
}

export default ManagerRequestPage;