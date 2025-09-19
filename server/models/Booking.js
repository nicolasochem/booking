const mongoose = require('mongoose');

/**
 * Booking schema - stores booking data in the database
 * Google Calendar is used as an informational display for owners
 */
const BookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  checkInDate: {
    type: Date,
    required: true
  },
  checkOutDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending'
  },
  googleCalendarEventId: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Add validation to ensure booking is within the 2-month window
BookingSchema.pre('save', function(next) {
  const now = new Date();
  const twoMonthsFromNow = new Date();
  twoMonthsFromNow.setMonth(now.getMonth() + 2);
  
  if (this.checkInDate < now) {
    return next(new Error('Check-in date cannot be in the past'));
  }
  
  if (this.checkInDate > twoMonthsFromNow) {
    return next(new Error('Bookings can only be made up to 2 months in advance'));
  }
  
  if (this.checkOutDate <= this.checkInDate) {
    return next(new Error('Check-out date must be after check-in date'));
  }
  
  next();
});

module.exports = mongoose.model('Booking', BookingSchema);

