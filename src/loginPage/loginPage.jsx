import { useState } from 'react';
import './loginPage.css';
import { app } from '../firebase.js';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import {useNavigate} from 'react-router-dom';

const auth = getAuth(app);

function LoginPage() {
    const navigate = useNavigate(); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError('Login failed. Please check your credentials.');
    }
  };

  function handleRegisterButton() {
    navigate('/register');
  }

  function loggedInPage() {
    navigate('/loggedIn');
  }

  return (
    <div className="login-container">
      <h2>Login to Event2Nite</h2>
      {error && <p className="error-message">{error}</p>}
      <form className="login-form" onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            name="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" onClick={loggedInPage}>Login</button>
      </form>
      <p className="signup-link" onClick={handleRegisterButton}>Don't have an account? <a href="#">Sign up</a></p>
    </div>
  );
}

export default LoginPage;