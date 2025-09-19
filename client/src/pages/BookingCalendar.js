import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { addDays, format, isAfter, isBefore, isEqual } from 'date-fns';
import Alert from '../components/Alert';

const BookingCalendar = () => {
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [availableDates, setAvailableDates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [success, setSuccess] = useState(false);

  // Get available dates
  useEffect(() => {
    const fetchAvailableDates = async () => {
      try {
        const res = await axios.get('/bookings/available');
        setAvailableDates(res.data);
      } catch (err) {
        console.error('Error fetching available dates:', err);
        setAlert({
          type: 'danger',
          message: 'Failed to load available dates. Please try again.'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAvailableDates();
  }, []);

  // Check if a date is available
  const isDateAvailable = (date) => {
    if (!availableDates.length) return false;

    const dateStr = format(date, 'yyyy-MM-dd');
    const dateInfo = availableDates.find(d => d.date === dateStr);

    return dateInfo ? dateInfo.available : false;
  };

  // Check if a date has a checkout (booking ending)
  const hasCheckout = (date) => {
    if (!availableDates.length) return false;

    const dateStr = format(date, 'yyyy-MM-dd');
    const dateInfo = availableDates.find(d => d.date === dateStr);

    return dateInfo && dateInfo.hasCheckout;
  };

  // Check if a date has a checkin (booking starting)
  const hasCheckin = (date) => {
    if (!availableDates.length) return false;

    const dateStr = format(date, 'yyyy-MM-dd');
    const dateInfo = availableDates.find(d => d.date === dateStr);

    return dateInfo && dateInfo.hasCheckin;
  };

  // Check if a date is in the past or beyond the 2-month window
  const isDateOutOfRange = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const twoMonthsFromNow = new Date();
    twoMonthsFromNow.setMonth(today.getMonth() + 2);
    twoMonthsFromNow.setHours(23, 59, 59, 999);

    return isBefore(date, today) || isAfter(date, twoMonthsFromNow);
  };

  // We don't need custom day rendering anymore - we'll use CSS classes instead
  // This allows the DatePicker to handle hover states properly

  // Filter dates for calendar
  const filterAvailableDates = (date) => {
    // Always allow selecting the current end date (if there is one)
    if (endDate && format(date, 'yyyy-MM-dd') === format(endDate, 'yyyy-MM-dd')) {
      return true;
    }

    // Don't allow selecting dates in the past or beyond 2-month window
    if (isDateOutOfRange(date)) {
      return false;
    }

    // Don't allow selecting dates that have a check-in (first day of existing booking)
    // ONLY when selecting the first date (check-in)
    if (!startDate && hasCheckin(date)) {
      return false;
    }

    // For the start date or the first date of a range
    if (!startDate) {
      return isDateAvailable(date);
    }

    // For dates after the start date
    if (isAfter(date, startDate)) {
      // Check if all dates between start and this date are available
      let currentDate = new Date(startDate);
      while (isBefore(currentDate, date)) {
        if (!isDateAvailable(currentDate)) {
          return false;
        }
        currentDate = addDays(currentDate, 1);
      }
      return isDateAvailable(date);
    }

    // For dates before the start date
    return isDateAvailable(date);
  };

  // Handle date range changes
  const handleDateRangeChange = (update) => {
    // If the user clicked the same date twice (start and end are the same)
    if (update[0] && update[1] && isEqual(update[0], update[1])) {
      // Deselect the date by setting both to null
      setDateRange([null, null]);
    } else {
      setDateRange(update);
    }
  };

  // Handle booking submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      setAlert({ type: 'danger', message: 'Please select check-in and check-out dates' });
      return;
    }

    setIsSubmitting(true);
    setAlert({ type: '', message: '' });

    // Create dates with timezone-safe formatting
    // Use the date part only and set time to noon PT to avoid timezone issues
    const checkInStr = format(startDate, 'yyyy-MM-dd');
    const checkOutStr = format(endDate, 'yyyy-MM-dd');

    try {
      await axios.post('/bookings', {
        checkInDate: checkInStr,
        checkOutDate: checkOutStr
      });

      setSuccess(true);
    } catch (err) {
      setAlert({
        type: 'danger',
        message: err.response?.data?.message || 'Failed to create booking'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ marginTop: '50px', textAlign: 'center' }}>
        <h2>Loading Calendar...</h2>
      </div>
    );
  }

  if (success) {
    return (
      <div style={{ marginTop: '50px' }}>
        <div className="alert alert-success">
          <h3>Booking Confirmed!</h3>
          <p>
            Your booking has been successfully confirmed for:
          </p>
          <p>
            <strong>Check-in:</strong> {format(startDate, 'MMMM d, yyyy')}
          </p>
          <p>
            <strong>Check-out:</strong> {format(endDate, 'MMMM d, yyyy')}
          </p>
          <p>
            You can view all your bookings in the "My Bookings" section.
          </p>
        </div>

        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <button
            onClick={async () => {
              setDateRange([null, null]);
              setSuccess(false);

              // Fetch updated availability data
              setIsLoading(true);
              try {
                const res = await axios.get('/bookings/available');
                setAvailableDates(res.data);
              } catch (err) {
                console.error('Error refreshing available dates:', err);
                setAlert({
                  type: 'danger',
                  message: 'Failed to refresh availability data. Some dates may appear incorrectly.'
                });
              } finally {
                setIsLoading(false);
              }
            }}
            className="btn btn-primary"
          >
            Make Another Booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginTop: '50px' }}>
      <h1>Book Your Stay</h1>

      <Alert type={alert.type} message={alert.message} />

      <div style={{ marginTop: '30px' }}>

        <form onSubmit={handleSubmit} style={{ marginTop: '30px' }}>
          <div className="calendar-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="form-group">
              <div style={{ marginBottom: '15px' }}>
                <div>
                  <strong>Check-in:</strong> {startDate ? format(startDate, 'MMMM d, yyyy') : 'Not selected'}
                  {' - '}
                  <strong>Check-out:</strong> {endDate ? format(endDate, 'MMMM d, yyyy') : 'Not selected'}
                </div>
              </div>

              <div style={{ marginTop: '30px', marginBottom: '30px', textAlign: 'center' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!startDate || !endDate || isSubmitting}
                >
                  {isSubmitting ? 'Booking...' : 'Book Now'}
                </button>
              </div>

              <DatePicker
                selected={startDate}
                onChange={handleDateRangeChange}
                startDate={startDate}
                endDate={endDate}
                minDate={new Date()}
                maxDate={addDays(new Date(), 60)} // 2 months
                filterDate={filterAvailableDates}
                selectsRange
                inline
                monthsShown={2}
                calendarClassName="custom-calendar"
                dayClassName={date => {
                  const dateStr = format(date, 'yyyy-MM-dd');

                  // For dates out of range (past or beyond 2 months)
                  if (isDateOutOfRange(date)) return "out-of-range-day";

                  // Check for selected range start/end
                  const isRangeStart = startDate && format(startDate, 'yyyy-MM-dd') === dateStr;
                  const isRangeEnd = endDate && format(endDate, 'yyyy-MM-dd') === dateStr;

                  // Check if date has checkin or checkout from other bookings
                  const isCheckout = hasCheckout(date);
                  const isCheckin = hasCheckin(date);

                  // For user's selected start date
                  if (isRangeStart) {
                    // Check if this date has a checkout (meaning it's busy in the morning)
                    if (isCheckout) {
                      return "selected-checkin-busy-morning";
                    } else {
                      // Regular check-in with free morning
                      return "selected-checkin";
                    }
                  }

                  // For user's selected end date
                  if (isRangeEnd) {
                    // Check if this date has a checkin (meaning it's busy in the afternoon)
                    if (isCheckin) {
                      return "selected-checkout-busy-afternoon";
                    } else {
                      // Regular check-out with free afternoon
                      return "selected-checkout";
                    }
                  }

                  // For same-day checkout and checkin
                  if (isCheckout && isCheckin) {
                    return "day-checkout-checkin";
                  }

                  // For checkout days (end of a booking)
                  if (isCheckout) {
                    return isDateAvailable(date) ? "day-checkout-available" : "day-checkout-unavailable";
                  }

                  // For checkin days (start of a booking)
                  if (isCheckin) {
                    return isDateAvailable(date) ? "day-checkin-available" : "day-checkin-unavailable";
                  }

                  // For standard available/unavailable dates
                  if (isDateAvailable(date)) return "available-day";

                  // For unavailable dates
                  return "unavailable-day";
                }}
              />
            </div>
          </div>
          <div style={{ marginTop: '50px' }}>
            <div style={{ display: 'flex', gap: '20px', marginTop: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', margin: '5px 10px' }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  backgroundColor: '#ccffcc',
                  border: '1px solid #ddd',
                  marginRight: '10px'
                }}></div>
                <span>Available</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', margin: '5px 10px' }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  backgroundColor: '#ffcdd2',
                  border: '1px solid #ddd',
                  marginRight: '10px'
                }}></div>
                <span>Busy</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', margin: '5px 10px' }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  backgroundColor: '#e0e0e0',
                  border: '1px solid #ddd',
                  marginRight: '10px'
                }}></div>
                <span>Unavailable</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', margin: '5px 10px' }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  backgroundColor: '#4a90e2',
                  border: '1px solid #3a7bc8',
                  marginRight: '10px'
                }}></div>
                <span>Selected</span>
              </div>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};

export default BookingCalendar;

