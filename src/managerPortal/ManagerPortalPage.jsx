import { useState } from "react";
import "./ManagerPortalPage.css";
import { app, db } from "../firebase";
import { getAuth, signInWithEmailAndPassword, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getDoc, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";

const auth = getAuth(app);

function ManagerPortalPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleManagerLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (!email || !password) {
        setError("Please fill in all fields.");
        return;
      }

      // Set persistence to LOCAL (stays logged in even after browser close)
      await setPersistence(auth, browserLocalPersistence);

      // Sign in
      const userCredentials = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredentials.user;

      // Fetch Firestore user doc
      const userDocRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userDocRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();

        if (userData.isAdmin === true) {
          console.log("Admin logged in:", user.email);
          navigate("/"); 
        } else {
          setError("Access denied: This account is not an admin.");
        }
      } else {
        setError("No user record found in database.");
      }
    } catch (err) {
      console.error("Manager login error:", err);
      setError("Login failed. Please check your credentials.");
    }
  };

  return (
    <>
      <NavBar current="manager" />

      <div className="login-page">
        <div className="overAllDiv">
          <h1>Manager Portal</h1>
          <div className="login-container">
            {error && <p className="error-message">{error}</p>}

            <form onSubmit={handleManagerLogin} className="login-form">
              <div className="inputRow">
                <label htmlFor="email" className="inputLabel">Email:</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="manager@example.com"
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
                  placeholder="Your password"
                  required
                />
              </div>

              <button type="submit" className="login-button">
                Login as Manager
              </button>
            </form>
          
            <div className="info-note">
              <hr className="separator"></hr>
              <p>Note: Only users with admin privileges can access the manager dashboard.</p>
              <p>If you believe you should have access, please contact support.</p>
              <p>Thank you for managing with Event2Nite!</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ManagerPortalPage;
