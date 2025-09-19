const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Public routes
router.get('/available', bookingController.getAvailableDates);

// Protected routes
router.post('/', auth, bookingController.createBooking);
router.get('/user', auth, bookingController.getUserBookings);
router.put('/:id/cancel', auth, bookingController.cancelBooking);

// Admin routes
router.get('/all', auth, admin, bookingController.getAllBookings);

module.exports = router;

