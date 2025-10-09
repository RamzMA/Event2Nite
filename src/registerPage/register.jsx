import React from 'react';
import './register.css';

function RegisterPage() {
  return (
    <div className='register-page'>
        <div className='register-container'>
           <h2 className='registerTitle'>Register Page</h2>
           <form className='register-form'>
            <div className='form-group'>
                <label htmlFor='email'>Email:</label>
                <input type='email' id='email' name='email' />
            </div>
            <div className='form-group'>
                <label htmlFor='password'>Password:</label>
                <input type='password' id='password' name='password' />
            </div>
            <div className='form-group'>
                <label htmlFor='confirmPassword'>Confirm Password:</label>
                <input type='password' id='confirmPassword' name='confirmPassword' />
            </div>
            <div className='form-group admin-group'>
                <label htmlFor='isAdmin' className='forAdmin'>Admin:</label>
                <input type='checkbox' id='isAdmin' name='isAdmin' className='admin' />
            </div>
            <button type='submit'>Register</button>
           </form>
        </div>
    </div>
  );
}

export default RegisterPage;