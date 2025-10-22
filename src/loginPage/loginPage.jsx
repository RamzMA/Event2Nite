import { useState, useEffect } from 'react';
import './loginPage.css';
import { app } from '../firebase.js';
import { getAuth, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { useNavigate, Link, Navigate } from 'react-router-dom';

const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence);

function LoginPage() {
  const navigate = useNavigate(); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Load remembered email/password
  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    const savedPassword = localStorage.getItem('rememberedPassword');
    if (savedEmail && savedPassword) {
      setEmail(savedEmail);
      setPassword(savedPassword);
      setRememberMe(true);
    }
  }, []);

  // Handle Google login
  const googleLogin = async () => {
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      console.log('Google user logged in:', user);
      navigate('/loggedIn');
    } catch (error) {
      console.error('Google login error:', error);
      setError('Google sign-in failed. Please try again.');
    }
  };

  // Handle email/password login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      if (!email || !password) {
        setError('Please fill in all fields.');
        return;
      }

      const userCredentials = await signInWithEmailAndPassword(auth, email, password);
      console.log('User logged in:', userCredentials.user);

      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
        localStorage.setItem('rememberedPassword', password);
      } else {
        localStorage.removeItem('rememberedEmail');
        localStorage.removeItem('rememberedPassword');
      }

      navigate('/loggedIn');
    } catch (err) {
      console.error('Login error:', err);
      if (err.code === 'auth/invalid-credential') {
        setError('Login failed, password or email incorrect');
      } else {
        setError('Login failed. Please check your credentials.');
      }
    }
  };

  return (
    <>
    <div className="loginPageFull">
      {/*  Navbar (linked */}
      <div className="navBar">
        <h2 className="navBarTitle">Event2Nite</h2>
        <div className="navBarButtons">
          <button className="navBarButton left">
            <Link to="/register">Sign Up</Link>
          </button>
          <button className="navBarButton current">
            <Link to="/login">Sign In</Link>
          </button>
          <button className="navBarButton right">
            <Link to="/managerportal">Manager Portal</Link>
          </button>
        </div>
      </div>

      {/*  Login content */}
      <div className="login-page">
        <div className="overAllDiv">
          <h1>Login</h1>
          <div className="login-container">
            {error && <p className="error-message">{error}</p>}

            <form onSubmit={handleLogin} className="login-form">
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

              <div className="rememberMe">
                <label className="rememberMeLabel" htmlFor="remember">
                  <input
                    type="checkbox"
                    id="remember"
                    className="rememberMeCheckbox"
                    name="remember"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember Me
                </label>
              </div>

              {/* Login + Forgot password */}
              <div className="loginAndForget">
                <button type="submit" className="login-button">Login</button>
                <Link to="/forgotpassword" className="forgot-link">Forgot Password?</Link>
              </div>
            </form>

            {/* Divider */}
            <div className="divider">
              <span>OR</span>
            </div>

            {/* Google login */}
            <div className="social-login">
              <p>Sign In using your account with</p>
              <div className="social-buttons">
                <button type="button" className="social-btn google" onClick={googleLogin}>
                  Google
                </button>
                <button type="button" className="social-btn guestAccount" onClick={() => navigate('/loggedIn')}>
                  Guest Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

export default LoginPage;
