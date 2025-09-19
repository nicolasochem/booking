import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div style={{ marginTop: '50px', textAlign: 'center' }}>
      <div style={{ marginTop: '30px' }}>
        <Link to="/login" className="btn btn-primary" style={{ marginRight: '15px' }}>
          Login
        </Link>
        <Link to="/register" className="btn btn-primary">
          Register
        </Link>
      </div>
    </div>
  );
};

export default Home;

