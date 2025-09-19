import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [propertyInfo, setPropertyInfo] = useState({
    address: 'Loading...',
    doorCode: 'Loading...',
    wifiName: 'Loading...',
    wifiPassword: 'Loading...'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPropertyInfo = async () => {
      try {
        const res = await axios.get('/api/property/property-info');
        setPropertyInfo(res.data);
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching property info:', err);
        setError('Failed to load property information. Please try refreshing the page.');
        setIsLoading(false);
      }
    };

    fetchPropertyInfo();
  }, []);

  return (
    <div style={{ marginTop: '50px' }}>
      <h1>Welcome, {user.email}</h1>

      <div style={{ marginTop: '30px' }}>
        <h2>Actions</h2>
        <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
          <Link to="/book" className="btn btn-primary">
            Book a Stay
          </Link>
          <Link to="/my-bookings" className="btn btn-primary">
            View My Bookings
          </Link>
        </div>
      </div>

      <div style={{ marginTop: '50px' }}>
        <h2>Information</h2>
        {error ? (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        ) : (
          <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginTop: '10px' }}>
            <li>Bookings open 2 months in advance</li>
            <li>Please cancel if no longer coming</li>
            <li>Address: <b>{isLoading ? 'Loading...' : propertyInfo.address}</b></li>
            <li>Door Code: <b>{isLoading ? 'Loading...' : propertyInfo.doorCode}</b></li>
            <li>Wifi Name: <b>{isLoading ? 'Loading...' : propertyInfo.wifiName}</b></li>
            <li>Wifi Password: <b>{isLoading ? 'Loading...' : propertyInfo.wifiPassword}</b></li>
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

