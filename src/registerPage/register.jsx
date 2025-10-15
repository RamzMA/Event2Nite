import {useState} from 'react';
import './register.css';
import '../loginPage/loginPage.css';
import { useNavigate } from 'react-router-dom';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { app } from '../firebase.js';
import {getFirestore, doc, setDoc} from 'firebase/firestore';

function RegisterPage() {
    const navigate = useNavigate(); 
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [admin, setAdminStatus] = useState(false);
    const [error, setError] = useState('');
    
    // Handle registration form submission
    const handleRegister = async (e) => {
        e.preventDefault();
        const auth = getAuth(app);
        const db = getFirestore(app);

         // Basic validation
        if(password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (!email || !password || !confirmPassword) {
            setError('Please fill in all fields.');
            return;
        }
        if (password.length < 6) {
            setError('Password should be at least 6 characters long.');
            return;
        }

        try {
        const createUser = await createUserWithEmailAndPassword(auth, email, password);
        console.log('User registered:', createUser.user);

        //Store details on admin status in firestore
        const userDoc = doc(db, 'users', createUser.user.uid);
        await setDoc(userDoc, {
            email: email,
            isAdmin: admin,
            createdAt: new Date()
        });


        navigate('/loggedIn');
        }catch (err) {
            console.error('Registration error:', err);
            if (err.code === 'auth/email-already-in-use') {
                setError('Email already in use. Please use a different email.');
            } else {
                setError('Registration failed. Please try again.');
            }
            
    }
    };

  return (
    <div className='register-page'>
        <div className='register-container'>
           <h2 className='registerTitle'>Register Page</h2>
           <form className='register-form'>
              {error && <p className='error-message'>{error}</p>}
            <div className='form-group'>
                <label htmlFor='email'>Email:</label>
                <input type='email' className='login-input' id='email' name='email' onChange={(e) => setEmail(e.target.value)}/>
            </div>
            <div className='form-group'>
                <label htmlFor='password'>Password:</label>
                <input type='password' className='login-input' id='password' name='password' onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className='form-group'>
                <label htmlFor='confirmPassword'>Confirm Password:</label>
                <input type='password' className='login-input' id='confirmPassword' name='confirmPassword' onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            <div className='form-group admin-group'>
                <label htmlFor='isAdmin' className='forAdmin'>Admin:</label>
                <input type='checkbox' id='isAdmin' name='isAdmin' className='admin' onChange={(e) => setAdminStatus(e.target.checked)} />
            </div>
            <button type='submit' onClick={handleRegister}>Register</button>
            <button onClick={() => navigate('/loginPage')} className='backToLogin'>Back to Login</button>
           </form>
        </div>
    </div>
  );
}

export default RegisterPage;