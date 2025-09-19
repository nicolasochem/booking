import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const { email, password } = formData;
  
  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const onSubmit = async e => {
    e.preventDefault();
    
    // Clear previous alerts
    setAlert({ type: '', message: '' });
    
    setIsSubmitting(true);
    
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      // Check if we're in development mode and got a verification link
      if (err.response?.data?.devMode && err.response?.data?.verificationLink) {
        setAlert({ 
          type: 'warning', 
          message: (
            <div>
              <p>{err.response.data.message}</p>
              <p>
                <strong>Development Mode:</strong> You can{' '}
                <a 
                  href={err.response.data.verificationLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'underline' }}
                >
                  click here
                </a> 
                {' '}to verify your email.
              </p>
            </div>
          )
        });
      } else {
        setAlert({ 
          type: 'danger', 
          message: err.response?.data?.message || 'Login failed' 
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="form-container" style={{ marginTop: '50px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Login to Your Account</h2>
      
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
          />
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: '100%' }}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>
      
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
        <p>
          <Link to="/forgot-password">Forgot Password?</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

