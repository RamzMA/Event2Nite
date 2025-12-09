import { useState } from "react";
import "./ForgotPasswordPage.css";
import NavBar from "../components/NavBar.jsx";
import Footer from "../components/Footer.jsx";
import { app } from "../firebase.js";
import { getAuth, sendPasswordResetEmail } from "firebase/auth";
import { Link } from "react-router-dom";

const auth = getAuth(app);

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!email) {
      setError("Please enter your email.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("Password reset email sent! Check your inbox.");
    } catch (err) {
      console.error("Error sending reset email:", err);
      setError("Failed to send reset email. Check your email address.");
    }
  };

  return (
    <>
      <NavBar />
      <div className="forgot-page">
        <div className="overAllDiv">
          <h1>Forgot Password</h1>
          <div className="forgot-container">
            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <form onSubmit={handleResetPassword} className="forgot-form">
              <div className="inputRow">
                <label htmlFor="email" className="inputLabel">Email:</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@example.com"
                  required
                />
              </div>

              <button type="submit" className="reset-button">Send Reset Email</button>

              <p className="back-login">
                Remembered your password? <Link to="/login">Back to Login</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default ForgotPasswordPage;
