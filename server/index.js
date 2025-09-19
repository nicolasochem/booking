require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/booking');

// Set default environment variables for development
if (process.env.NODE_ENV === 'development') {
  // Default to development mode
  process.env.NODE_ENV = process.env.NODE_ENV || 'development';

  // Set development options if not specified
  process.env.DEV_AUTO_VERIFY = process.env.DEV_AUTO_VERIFY || 'true';
  process.env.DEV_SKIP_VERIFICATION = process.env.DEV_SKIP_VERIFICATION || 'true';
  process.env.DEV_AUTO_VERIFY_ON_LOGIN = process.env.DEV_AUTO_VERIFY_ON_LOGIN || 'true';

  // Set a default JWT secret for development if not specified
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'dev_jwt_secret_do_not_use_in_production';
    console.log('[DEV] Warning: Using default JWT_SECRET. Set a custom JWT_SECRET in .env for better security.');
  }

  // Check for Google Calendar configuration (optional)
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON || !process.env.GOOGLE_CALENDAR_ID) {
    console.log('[DEV] Note: Google Calendar integration is not configured.');
    console.log('[DEV] Calendar integration is optional - bookings will still work but won\'t be added to Google Calendar.');
    console.log('[DEV] See DEVELOPMENT.md for setup instructions if you want to enable Calendar integration.');
  }

  // Check for SendGrid configuration
  if (!process.env.SENDGRID_API_KEY) {
    console.log('[DEV] Note: SendGrid is not configured. Emails will be sent using nodemailer if configured, otherwise they will be skipped.');
    console.log('[DEV] See DEVELOPMENT.md for SendGrid setup instructions.');
  } else {
    console.log('[DEV] SendGrid API key found. Emails will be sent using SendGrid.');
  }
  
  // Check for property information
  if (!process.env.PROPERTY_ADDRESS || 
      !process.env.PROPERTY_DOOR_CODE || 
      !process.env.PROPERTY_WIFI_NAME || 
      !process.env.PROPERTY_WIFI_PASSWORD) {
    console.log('[DEV] Warning: Property information not fully configured in environment variables.');
    console.log('[DEV] Add PROPERTY_ADDRESS, PROPERTY_DOOR_CODE, PROPERTY_WIFI_NAME, and PROPERTY_WIFI_PASSWORD to your .env file.');
  }

  console.log('[DEV] Running in development mode with auto-verification enabled');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Import the new property routes
const propertyRoutes = require('./routes/property');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/property', propertyRoutes);

// Database connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Server start
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

