const Booking = require('../models/Booking');
const { 
  createCalendarEvent, 
  deleteCalendarEvent
} = require('../utils/googleCalendar');

// Get all available dates (for calendar display)
exports.getAvailableDates = async (req, res) => {
  try {
    // Get all bookings for the next two months from database
    const now = new Date();
    const twoMonthsFromNow = new Date();
    twoMonthsFromNow.setMonth(now.getMonth() + 2);
    
    const bookings = await Booking.find({
      checkInDate: { $gte: now },
      checkOutDate: { $lte: twoMonthsFromNow },
      status: 'confirmed'
    }).select('checkInDate checkOutDate');
    
    // Create an array of all dates in the next two months
    const allDates = [];
    const currentDate = new Date(now);
    currentDate.setHours(0, 0, 0, 0);
    
    while (currentDate <= twoMonthsFromNow) {
      allDates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Use bookings from database
    const bookingDates = bookings;
    
    // Mark dates as available or not, and identify check-in/check-out dates
    const availability = allDates.map(date => {
      const dateStr = date.toISOString().split('T')[0];
      
      // Check if date is a check-in date (start of any booking)
      const isCheckin = bookingDates.some(booking => {
        const checkIn = new Date(booking.checkInDate);
        checkIn.setHours(0, 0, 0, 0);
        return checkIn.getTime() === date.getTime();
      });
      
      // Check if date is a check-out date (end of any booking)
      const isCheckout = bookingDates.some(booking => {
        const checkOut = new Date(booking.checkOutDate);
        checkOut.setHours(0, 0, 0, 0);
        return checkOut.getTime() === date.getTime();
      });
      
      // Check if date is within any booking period (excluding check-in and check-out dates)
      const isBooked = bookingDates.some(booking => {
        const checkIn = new Date(booking.checkInDate);
        const checkOut = new Date(booking.checkOutDate);
        checkIn.setHours(0, 0, 0, 0);
        checkOut.setHours(0, 0, 0, 0);
        
        return date > checkIn && date < checkOut;
      });
      
      return {
        date: dateStr,
        available: !isBooked && (!isCheckin || !isCheckout), // Available if not booked and not both check-in and check-out
        hasCheckin: isCheckin,
        hasCheckout: isCheckout
      };
    });
    
    res.status(200).json(availability);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new booking
exports.createBooking = async (req, res) => {
  try {
    const { checkInDate, checkOutDate } = req.body;
    const userId = req.user._id;
    
    // Convert dates to Date objects with proper timezone handling
    // Parse the date strings and create new Date objects with time set to noon
    // This ensures consistent date handling regardless of the server's timezone
    const checkIn = new Date(`${checkInDate}T12:00:00`);
    const checkOut = new Date(`${checkOutDate}T12:00:00`);
    
    // Check if dates are valid
    if (checkIn >= checkOut) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }
    
    // Check if dates are within the 2-month window
    const now = new Date();
    const twoMonthsFromNow = new Date();
    twoMonthsFromNow.setMonth(now.getMonth() + 2);
    
    if (checkIn < now) {
      return res.status(400).json({ message: 'Check-in date cannot be in the past' });
    }
    
    if (checkIn > twoMonthsFromNow) {
      return res.status(400).json({ message: 'Bookings can only be made up to 2 months in advance' });
    }
    
    // Check if dates are available (check against existing bookings in the database)
    const conflictingBookings = await Booking.find({
      status: 'confirmed',
      $or: [
        // Case 1: New booking check-in date falls within an existing booking
        {
          checkInDate: { $lte: checkIn },
          checkOutDate: { $gt: checkIn }
        },
        // Case 2: New booking check-out date falls within an existing booking
        {
          checkInDate: { $lt: checkOut },
          checkOutDate: { $gte: checkOut }
        },
        // Case 3: New booking completely encompasses an existing booking
        {
          checkInDate: { $gte: checkIn },
          checkOutDate: { $lte: checkOut }
        }
      ]
    });
    
    if (conflictingBookings.length > 0) {
      return res.status(400).json({ message: 'Selected dates are not available' });
    }
    
    // Create booking in database first
    const booking = new Booking({
      user: userId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      status: 'confirmed'
    });
    
    await booking.save();
    
    // Try to create event in Google Calendar (for information only)
    try {
      const calendarEvent = await createCalendarEvent(req.user, checkIn, checkOut);
      
      if (calendarEvent && calendarEvent.id) {
        booking.googleCalendarEventId = calendarEvent.id;
        await booking.save();
      }
    } catch (calendarError) {
      console.error('Google Calendar integration error:', calendarError);
      // Continue with booking creation even if calendar integration fails
    }
    
    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user's bookings
exports.getUserBookings = async (req, res) => {
  try {
    // Get bookings from database for this user
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    
    res.status(200).json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Cancel a booking
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    });
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if booking is in the future
    if (new Date(booking.checkInDate) <= new Date()) {
      return res.status(400).json({ message: 'Cannot cancel past or current bookings' });
    }
    
    // Try to remove from Google Calendar (if there's an event ID)
    if (booking.googleCalendarEventId) {
      try {
        await deleteCalendarEvent(booking.googleCalendarEventId);
      } catch (calendarError) {
        console.error('Google Calendar deletion error:', calendarError);
        // Continue with booking cancellation even if calendar deletion fails
      }
    }
    
    // Update booking status
    booking.status = 'cancelled';
    await booking.save();
    
    res.status(200).json({ message: 'Booking cancelled successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin: Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'email')
      .sort({ createdAt: -1 });
    
    res.status(200).json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

