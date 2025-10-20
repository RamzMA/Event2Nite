import { useState } from "react";
import "./register.css";
import { app } from "../firebase";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";

const auth = getAuth(app);

function RegisterPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      console.log("User registered:", userCredential.user);
      setSuccess("Registration successful! Redirecting...");
      setTimeout(() => navigate("/loggedIn"), 1500);
    } catch (err) {
      console.error("Registration error:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("Email already in use.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else {
        setError("Failed to register. Try again later.");
      }
    }
  };

  return (
    <>
      {/* ✅ Navbar identical to login */}
      <div className="navBar">
        <h2 className="navBarTitle">Event2Nite</h2>
        <div className="navBarButtons">
          <button className="navBarButton current">Sign Up</button>
          <button className="navBarButton left">
            <Link to="/login">Sign In</Link>
          </button>
          <button className="navBarButton right">
            <Link to="/managerportal">Manager Portal</Link>
          </button>
        </div>
      </div>

      {/* ✅ Centered container matching login */}
      <div className="register-page">
        <div className="overAllDiv">
          <h1>Create an Account</h1>

          <div className="register-container">
            <form onSubmit={handleRegister} className="register-form">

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

              <div className="inputRow">
                <label htmlFor="password" className="inputLabel">Password:</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password123"
                  required
                />
              </div>

              <div className="inputRow">
                <label htmlFor="confirmPassword" className="inputLabel">Confirm:</label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter Password"
                  required
                />
              </div>

              {error && <p className="error-message">{error}</p>}
              {success && <p className="success-message">{success}</p>}

              <button type="submit" className="register-button">Register</button>

              <p className="login-redirect">
                Already have an account? <Link to="/login">Login</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default RegisterPage;
