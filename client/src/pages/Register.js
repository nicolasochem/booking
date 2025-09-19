import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successData, setSuccessData] = useState(null);
  
  const { register } = useAuth();
  
  const { email, password, confirmPassword } = formData;
  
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
      const response = await register({ email, password });
      setSuccessData(response);
      setSuccess(true);
    } catch (err) {
      setAlert({ 
        type: 'danger', 
        message: err.response?.data?.message || 'Registration failed' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (success) {
    return (
      <div className="form-container" style={{ marginTop: '50px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Registration Successful!</h2>
        
        {successData && successData.devMode ? (
          <div>
            <p>
              Your account has been automatically verified in development mode.
            </p>
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <Link to="/login" className="btn btn-primary">
                Login Now
              </Link>
            </div>
          </div>
        ) : successData && successData.verificationLink ? (
          <div>
            <p>
              <strong>Development Mode:</strong> You can verify your email by clicking the link below:
            </p>
            <p style={{ marginTop: '15px', textAlign: 'center' }}>
              <a 
                href={successData.verificationLink} 
                className="btn btn-primary"
                target="_blank" 
                rel="noopener noreferrer"
              >
                Verify Email
              </a>
            </p>
          </div>
        ) : (
          <div>
            <p>
              A verification email has been sent to <strong>{email}</strong>. 
              Please check your inbox and click the verification link to complete your registration.
            </p>
            <p style={{ marginTop: '20px' }}>
              If you don't see the email, please check your spam folder.
            </p>
          </div>
        )}
      </div>
    );
  }
  
  return (
    <div className="form-container" style={{ marginTop: '50px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Create an Account</h2>
      
      <Alert type={alert.type} message={alert.message} />
      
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
        
        <div className="form-group">
          <label htmlFor="password" className="form-label">Password</label>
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
          <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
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
          {isSubmitting ? 'Registering...' : 'Register'}
        </button>
      </form>
      
      <p style={{ marginTop: '20px', textAlign: 'center' }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;

