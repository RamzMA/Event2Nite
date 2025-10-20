import { useState } from "react";
import "./ForgotPasswordPage.css";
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
      {/* ✅ Navbar (matches login/register) */}
      <div className="navBar">
        <h2 className="navBarTitle">Event2Nite</h2>
        <div className="navBarButtons">
          <button className="navBarButton left">
            <Link to="/register">Sign Up</Link>
          </button>
          <button className="navBarButton">
            <Link to="/login">Sign In</Link>
          </button>
          <button className="navBarButton right">
            <Link to="/managerportal">Manager Portal</Link>
          </button>
        </div>
      </div>

      {/* ✅ Page content */}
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
    </>
  );
}

export default ForgotPasswordPage;
