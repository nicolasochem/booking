## Features

- Bookings open 2 months in advance
- Bookings are per night
- First come, first served
- User authentication with email and password
- Email confirmation for account verification
- Users can only see availability, not other bookers' information
- Google Calendar integration for owners to view bookings in their calendar (informational only)
- Secure storage of sensitive property information (address, door codes, WiFi details) in environment variables

## Tech Stack

- **Frontend**: React, React Router, Axios
- **Backend**: Node.js, Express
- **Database**: MongoDB
- **Authentication**: JWT, bcrypt
- **Email**: Nodemailer
- **Calendar Integration**: Google Calendar API

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB
- Google Calendar API credentials (for owner features)

### Installation

1. Clone the repository:

   ```
   git clone <repository-url>
   cd booking
   ```

2. Install dependencies:

   ```
   # Install server dependencies
   cd server
   npm install

   # Install client dependencies
   cd ../client
   npm install
   ```

3. Configure environment variables:
   - Create a `.env` file in the server directory based on the provided example
   - Set up your MongoDB connection string
   - Configure email service credentials
   - Set up Google Calendar API credentials

4. Start the development servers:

   ```
   # Start the backend server
   cd server
   npm run dev

   # In a separate terminal, start the frontend
   cd client
   npm start
   ```

5. Access the application:
   - Frontend: <http://localhost:3000>
   - Backend API: <http://localhost:5000>

## Project Structure

```
booking/
├── client/                 # React frontend
│   ├── public/             # Static files
│   └── src/                # React source code
│       ├── components/     # Reusable components
│       ├── context/        # React context providers
│       ├── pages/          # Page components
│       └── utils/          # Utility functions
├── server/                 # Node.js backend
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Express middleware
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   └── utils/              # Utility functions
└── README.md               # Project documentation
```
