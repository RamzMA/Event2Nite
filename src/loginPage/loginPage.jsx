import { useState, useEffect } from 'react';
import './loginPage.css';
import { auth } from '../firebase.js';
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { useNavigate, Link } from 'react-router-dom';
import NavBar from '../components/NavBar';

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

  const googleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      console.log('Google user logged in:', result.user);
      navigate('/');
    } catch (error) {
      console.error('Google login error:', error);
      setError('Google sign-in failed. Please try again.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      if (!email || !password) {
        setError('Please fill in all fields.');
        return;
      }

      const userCredentials = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      console.log('User logged in:', userCredentials.user);

      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
        localStorage.setItem('rememberedPassword', password);
      } else {
        localStorage.removeItem('rememberedEmail');
        localStorage.removeItem('rememberedPassword');
      }

      navigate('/');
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
      <NavBar />
      <div className="auth-page login-bg">
        <div className="auth-wrapper">
          <div className="auth-card">
            <h1 className="auth-title">Login</h1>

            {error && <p className="auth-error">{error}</p>}

            <form onSubmit={handleLogin} className="auth-form">
              <div className="auth-input-row">
                <label htmlFor="email" className="auth-label">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@example.com"
                  required
                />
              </div>

              <div className="auth-input-row">
                <label htmlFor="password" className="auth-label">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password123"
                  required
                />
              </div>

              <div className="auth-remember-row">
                <label htmlFor="remember" className="auth-remember-label">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember Me
                </label>
              </div>

              <button type="submit" className="auth-primary-button">
                Login
              </button>

              <div className="auth-sub-row">
                <Link to="/forgotpassword" className="auth-link">
                  Forgot Password?
                </Link>
              </div>
            </form>

            <div className="auth-divider">
              <span>OR</span>
            </div>

            <div className="auth-social">
              <p>Sign in using your account with</p>
              <div className="auth-social-buttons">
                <button
                  type="button"
                  className="auth-secondary-button google"
                  onClick={googleLogin}
                >
                  Google
                </button>
                <button
                  type="button"
                  className="auth-secondary-button"
                  onClick={() => navigate('/loggedIn')}
                >
                  Guest Account
                </button>
              </div>
            </div>

            <div className="auth-footer-row">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="auth-link">
                Register
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default LoginPage;
