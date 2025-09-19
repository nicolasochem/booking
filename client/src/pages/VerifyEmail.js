import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';

const VerifyEmail = () => {
  const [status, setStatus] = useState('verifying');
  const [alert, setAlert] = useState({ type: '', message: '' });
  
  const { token } = useParams();
  const { verifyEmail } = useAuth();
  
  useEffect(() => {
    const verify = async () => {
      try {
        await verifyEmail(token);
        setStatus('success');
      } catch (err) {
        setStatus('error');
        setAlert({ 
          type: 'danger', 
          message: err.response?.data?.message || 'Verification failed' 
        });
      }
    };
    
    verify();
  }, [token, verifyEmail]);
  
  if (status === 'verifying') {
    return (
      <div className="form-container" style={{ marginTop: '50px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Verifying Your Email</h2>
        <p style={{ textAlign: 'center' }}>Please wait while we verify your email address...</p>
      </div>
    );
  }
  
  if (status === 'success') {
    return (
      <div className="form-container" style={{ marginTop: '50px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Email Verified!</h2>
        <p>
          Your email has been successfully verified. You can now log in to your account.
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
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Verification Failed</h2>
      
      <Alert type={alert.type} message={alert.message} />
      
      <p>
        There was a problem verifying your email address. The verification link may be invalid or expired.
      </p>
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <Link to="/login" className="btn btn-primary">
          Return to Login
        </Link>
      </div>
    </div>
  );
};

export default VerifyEmail;

