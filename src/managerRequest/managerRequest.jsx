import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { app, db } from "../firebase.js";
import { useAuth } from "../auth/AuthContext";
import "./managerRequest.css";

function ManagerRequestPage() {
    const { user, loading } = useAuth() || {};
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);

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
        }
    }, [user, loading, navigate]);

    const validate = () => {
        if (!name.trim()) return "Please enter your name.";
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
            await addDoc(collection(db, "managerRequests"), {
                name: name.trim(),
                email: email.trim(),
                reason: reason.trim(),
                approved: "pending",
                requestedByUid: user?.uid || null,
                createdAt: serverTimestamp(),
            });
        } catch (fireErr) {
           
            console.error("Failed to save manager request:", fireErr);
        }

        setSubmitting(false);
        setMessage({ type: "success", text: "Request sent! Redirecting to home page." });
            setTimeout(() => navigate("/"), 2500);
    };

    return (
        <div className="manager-request-page">
            <div className="request-card">
                <h2>Request Manager Access</h2>
                <p className="helper">Fill out the form below to request manager privileges. An email will be prepared to send to the administrator.</p>

                {message && (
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
                            placeholder="Your full name"
                            required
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
                        />
                    </label>

                    <label>
                        Why should you get manager access?
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Explain why you should be granted manager privileges..."
                            rows={6}
                            required
                        />
                    </label>

                    <div className="actions">
                        <button type="submit" className="primary" disabled={submitting}>
                            {submitting ? "Preparing..." : "Send Request"}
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
    );
}

export default ManagerRequestPage;