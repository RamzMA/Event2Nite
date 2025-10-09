import { useState } from 'react';
import './loginPage.css';
import { app } from '../firebase.js';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const auth = getAuth(app);

function LoginPage() {
  const navigate = useNavigate(); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [admin, setAdminStatus] = useState(false);

  // Handle login form submission
const handleLogin = async (e) => {
  e.preventDefault();
  try {
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const userCredentials = await signInWithEmailAndPassword(auth, email, password);
    console.log('User logged in:', userCredentials.user);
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

  // Navigate to the registration page
  const handleRegisterButton = () => {
    navigate('/register');
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h2 className="loginTitle">Login to Event2Nite</h2>

         <h3 className='adminOrUser'>{admin ? 'Event Host Login' : 'User Login'}</h3>
        {/* Form */}
        <form className="login-form" onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="example@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit">Login</button>
        </form>

        <p className="signup-link">
          Don't have an account?{' '}
          <span onClick={handleRegisterButton} style={{ cursor: 'pointer', color: '#007BFF' }}>
            Sign up
          </span>
        </p>


         {/* Toggle between Admin and User login */}
        <button className="admin-toggle" onClick={() => setAdminStatus(!admin)}>
          {admin ? 'Switch to User Login' : 'Switch to Event Host Login'}
        </button>
      </div>
    </div>
  );
}

export default LoginPage;
