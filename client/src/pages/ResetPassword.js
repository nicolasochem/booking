import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const { token } = useParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  
  const { password, confirmPassword } = formData;
  
  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const onSubmit = async e => {
    e.preventDefault();
    
    // Clear previous alerts
    setAlert({ type: '', message: '' });
    
    // Validate form
    if (password !== confirmPassword) {
      setAlert({ type: 'danger', message: 'Passwords do not match' });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await resetPassword(token, password);
      setSuccess(true);
    } catch (err) {
      setAlert({ 
        type: 'danger', 
        message: err.response?.data?.message || 'Failed to reset password' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (success) {
    return (
      <div className="form-container" style={{ marginTop: '50px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Password Reset Successful!</h2>
        <p>
          Your password has been successfully reset. You can now log in with your new password.
        </p>
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <Link to="/login" className="btn btn-primary">
            Login
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="form-container" style={{ marginTop: '50px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Reset Your Password</h2>
      
      <Alert type={alert.type} message={alert.message} />
      
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="password" className="form-label">New Password</label>
          <input
            type="password"
            id="password"
            name="password"
            value={password}
            onChange={onChange}
            className="form-input"
            required
            minLength="6"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={confirmPassword}
            onChange={onChange}
            className="form-input"
            required
            minLength="6"
          />
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: '100%' }}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
      
      <p style={{ marginTop: '20px', textAlign: 'center' }}>
        <Link to="/login">Return to Login</Link>
      </p>
    </div>
  );
};

export default ResetPassword;

