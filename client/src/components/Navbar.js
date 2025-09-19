import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to={user ? "/dashboard" : "/"} className="navbar-logo">
          Fulton Cabane
        </Link>

        <ul className="navbar-menu">
          {user ? (
            <>
              <li className="navbar-item">
                <Link to="/dashboard" className="navbar-link">
                  Info
                </Link>
              </li>
              <li className="navbar-item">
                <Link to="/book" className="navbar-link">
                  Book a Stay
                </Link>
              </li>
              <li className="navbar-item">
                <Link to="/my-bookings" className="navbar-link">
                  My Bookings
                </Link>
              </li>
              <li className="navbar-item">
                <button
                  onClick={logout}
                  className="navbar-link"
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    cursor: 'pointer',
                    fontSize: 'inherit',
                    fontWeight: 'inherit',
                    padding: 'inherit',
                    fontFamily: 'inherit'
                  }}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="navbar-item">
                <Link to="/login" className="navbar-link">
                  Login
                </Link>
              </li>
              <li className="navbar-item">
                <Link to="/register" className="navbar-link">
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;

