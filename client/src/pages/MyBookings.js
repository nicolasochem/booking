import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import Alert from '../components/Alert';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get('/bookings/user');
        setBookings(res.data);
      } catch (err) {
        console.error('Error fetching bookings:', err);
        setAlert({
          type: 'danger',
          message: 'Failed to load your bookings. Please try again.'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await axios.put(`/bookings/${id}/cancel`);

      // Update booking status in state
      setBookings(bookings.map(booking =>
        booking._id === id
          ? { ...booking, status: 'cancelled' }
          : booking
      ));

      setAlert({
        type: 'success',
        message: 'Booking cancelled successfully'
      });
    } catch (err) {
      console.error('Error cancelling booking:', err);
      setAlert({
        type: 'danger',
        message: err.response?.data?.message || 'Failed to cancel booking'
      });
    }
  };

  if (isLoading) {
    return (
      <div style={{ marginTop: '50px', textAlign: 'center' }}>
        <h2>Loading Your Bookings...</h2>
      </div>
    );
  }

  return (
    <div style={{ marginTop: '50px' }}>
      <h1>My Bookings</h1>

      <Alert type={alert.type} message={alert.message} />

      {bookings.length === 0 ? (
        <div style={{ marginTop: '30px', textAlign: 'center' }}>
          <p>You don't have any bookings yet.</p>
          <a href="/book" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Book a Stay
          </a>
        </div>
      ) : (
        <div style={{ marginTop: '30px' }}>
          {bookings.map(booking => (
            <div key={booking._id} className="booking-card">
              <div className="booking-dates">
                {format(new Date(`${booking.checkInDate.split('T')[0]}T12:00:00`), 'MMMM d, yyyy')} - {format(new Date(`${booking.checkOutDate.split('T')[0]}T12:00:00`), 'MMMM d, yyyy')}
              </div>

              <div style={{ marginTop: '10px' }}>
                <span
                  className={`booking-status booking-status-${booking.status}`}
                >
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
              </div>

              <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>Booked on:</strong> {format(new Date(`${booking.createdAt.split('T')[0]}T12:00:00`), 'MMMM d, yyyy')}
                </div>

                {booking.status === 'confirmed' && new Date(booking.checkInDate) > new Date() && (
                  <button
                    onClick={() => handleCancelBooking(booking._id)}
                    className="btn btn-danger"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;

