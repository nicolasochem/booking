const { google } = require('googleapis');

// Get Google Calendar client using service account JSON from environment variable
exports.getGoogleCalendarClient = async () => {
  try {
    // Check if we have the required environment variables
    if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON ||
      !process.env.GOOGLE_CALENDAR_ID) {
      console.warn('Google Calendar integration not configured - Calendar features will be disabled');
      return null; // Return null instead of throwing error, since Calendar is now optional
    }

    try {
      // Parse the service account JSON from environment variable
      const serviceAccountJson = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);

      // Create a JWT client using the service account credentials
      const jwtClient = new google.auth.JWT(
        serviceAccountJson.client_email,
        null,
        serviceAccountJson.private_key,
        ['https://www.googleapis.com/auth/calendar']
      );

      // Authorize the client
      await jwtClient.authorize();

      // Create a calendar client with the authenticated client
      return google.calendar({
        version: 'v3',
        auth: jwtClient
      });
    } catch (parseError) {
      console.error('Error parsing service account JSON:', parseError);
      console.warn('Calendar integration will be disabled');
      return null;
    }
  } catch (error) {
    console.error('Error creating Google Calendar client:', error);
    console.warn('Calendar integration will be disabled');
    return null; // Return null instead of throwing error, since Calendar is now optional
  }
};

// Check if dates are available in Google Calendar
exports.checkCalendarAvailability = async (checkInDate, checkOutDate) => {
  try {
    const calendar = await exports.getGoogleCalendarClient();

    // If calendar client is null, return available (since we're not using calendar as source of truth)
    if (!calendar) {
      return {
        available: true,
        events: []
      };
    }

    // Get events for the specified date range
    const response = await calendar.events.list({
      calendarId: process.env.GOOGLE_CALENDAR_ID,
      timeMin: new Date(checkInDate).toISOString(),
      timeMax: new Date(checkOutDate).toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
    });

    // If there are any events in this time range, the dates are not available
    return {
      available: response.data.items.length === 0,
      events: response.data.items
    };
  } catch (error) {
    console.error('Error checking calendar availability:', error);
    // Return available since calendar is optional
    return {
      available: true,
      events: []
    };
  }
};

// Create a calendar event for a booking
exports.createCalendarEvent = async (user, checkInDate, checkOutDate) => {
  try {
    const calendar = await exports.getGoogleCalendarClient();

    // If calendar client is null, return null (calendar is optional)
    if (!calendar) {
      return null;
    }

    // Format event data
    const event = {
      summary: 'Booking',
      description: `Booking by ${user.email}`,
      start: {
        date: new Date(checkInDate).toISOString().split('T')[0],
        timeZone: 'America/Los_Angeles',
      },
      end: {
        date: new Date(checkOutDate).toISOString().split('T')[0],
        timeZone: 'America/Los_Angeles',
      },
      // Add guest details to the event
      extendedProperties: {
        private: {
          userEmail: user.email,
          userId: user._id.toString()
        }
      }
    };

    const response = await calendar.events.insert({
      calendarId: process.env.GOOGLE_CALENDAR_ID,
      resource: event,
    });

    return response.data;
  } catch (error) {
    console.error('Error creating calendar event:', error);
    return null; // Return null instead of throwing error, since calendar is optional
  }
};

// Delete a calendar event for a booking
exports.deleteCalendarEvent = async (eventId) => {
  try {
    const calendar = await exports.getGoogleCalendarClient();

    // If calendar client is null, return true (calendar is optional)
    if (!calendar) {
      return true;
    }

    await calendar.events.delete({
      calendarId: process.env.GOOGLE_CALENDAR_ID,
      eventId: eventId
    });

    return true;
  } catch (error) {
    console.error('Error deleting calendar event:', error);
    return true; // Return true instead of throwing error, since calendar is optional
  }
};

// Get all bookings from calendar for a date range
exports.getCalendarEvents = async (startDate, endDate) => {
  try {
    const calendar = await exports.getGoogleCalendarClient();

    // If calendar client is null, return empty array (calendar is optional)
    if (!calendar) {
      return [];
    }

    const response = await calendar.events.list({
      calendarId: process.env.GOOGLE_CALENDAR_ID,
      timeMin: new Date(startDate).toISOString(),
      timeMax: new Date(endDate).toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
    });

    return response.data.items;
  } catch (error) {
    console.error('Error getting calendar events:', error);
    return []; // Return empty array instead of throwing error, since calendar is optional
  }
};

