import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const { forgotPassword } = useAuth();
  
  const onChange = e => {
    setEmail(e.target.value);
  };
  
  const onSubmit = async e => {
    e.preventDefault();
    
    // Clear previous alerts
    setAlert({ type: '', message: '' });
    
    setIsSubmitting(true);
    
    try {
      await forgotPassword(email);
      setSuccess(true);
    } catch (err) {
      setAlert({ 
        type: 'danger', 
        message: err.response?.data?.message || 'Failed to send reset email' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (success) {
    return (
      <div className="form-container" style={{ marginTop: '50px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Reset Email Sent!</h2>
        <p>
          A password reset link has been sent to <strong>{email}</strong>. 
          Please check your inbox and click the link to reset your password.
        </p>
        <p style={{ marginTop: '20px' }}>
          If you don't see the email, please check your spam folder.
        </p>
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <Link to="/login" className="btn btn-primary">
            Return to Login
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="form-container" style={{ marginTop: '50px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Forgot Password</h2>
      
      <Alert type={alert.type} message={alert.message} />
      
      <p style={{ marginBottom: '20px' }}>
        Enter your email address and we'll send you a link to reset your password.
      </p>
      
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="email" className="form-label">Email Address</label>
          <input
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={onChange}
            className="form-input"
            required
          />
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: '100%' }}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>
      
      <p style={{ marginTop: '20px', textAlign: 'center' }}>
        <Link to="/login">Return to Login</Link>
      </p>
    </div>
  );
};

export default ForgotPassword;

