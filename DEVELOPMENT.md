# Development Guide for Booking

This guide will help you set up and run the Booking application in development mode.

## Setting Up MongoDB

You have two options for setting up MongoDB:

### Option 1: Local MongoDB Installation

Follow the instructions in [MONGODB_SETUP.md](MONGODB_SETUP.md) to install and run MongoDB locally.

### Option 2: MongoDB Atlas (Cloud-hosted MongoDB)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a new cluster (the free tier is sufficient for development)
3. Set up database access:
   - Create a database user with password
   - Add your IP address to the IP access list (or use 0.0.0.0/0 for development)
4. Get your connection string:
   - Click "Connect" on your cluster
   - Select "Connect your application"
   - Copy the connection string

## Configuration

1. Create a `.env` file in the server directory:

   ```
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/booking?retryWrites=true&w=majority
   JWT_SECRET=your_jwt_secret_key_change_this_in_production
   CLIENT_URL=http://localhost:3000
   
   # Development Options
   DEV_AUTO_VERIFY=true
   DEV_SKIP_VERIFICATION=true
   DEV_AUTO_VERIFY_ON_LOGIN=true
   
   # Email Configuration (Choose ONE option)
   
   # Option 1: SendGrid (Recommended for production)
   SENDGRID_API_KEY=your_sendgrid_api_key
   SENDGRID_FROM_EMAIL=your_verified_sender@yourdomain.com
   
   # Option 2: SMTP/Gmail (For development only)
   EMAIL_SERVICE=gmail
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   
   # Google Calendar Configuration (required for booking system)
   GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...} # Your full service account JSON
   GOOGLE_CALENDAR_ID=your_google_calendar_id
   
   # Property Information (SENSITIVE - keep secure)
   PROPERTY_ADDRESS=123 Main Street, City, State, ZIP
   PROPERTY_DOOR_CODE=12345
   PROPERTY_WIFI_NAME=WiFi-Network-Name
   PROPERTY_WIFI_PASSWORD=wifi-password-here
   ```

   Note: If you omit JWT_SECRET in development mode, a default value will be used automatically.

   Replace `<username>`, `<password>`, and `<cluster-url>` with your MongoDB Atlas credentials.

## Setting Up Google Calendar Integration

The booking system uses Google Calendar for informational purposes, allowing owners to see bookings in their calendar. To set this up with a service account:

1. **Create a Google Cloud Project**:
   - Go to the [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project
   - Enable the Google Calendar API for your project

2. **Create a Service Account**:
   - In the Google Cloud Console, navigate to "IAM & Admin" > "Service Accounts"
   - Click "Create Service Account"
   - Enter a name and description for the service account
   - Click "Create and Continue"
   - You can skip role assignment for now
   - Click "Done"

3. **Generate a Service Account Key**:
   - Click on the service account you just created
   - Go to the "Keys" tab
   - Click "Add Key" > "Create new key"
   - Select JSON as the key type
   - Click "Create" to download the key file
   - Store this file securely in your project (e.g., in a `keys` directory that's in your .gitignore)

4. **Create or Select a Google Calendar**:
   - Create a new calendar in Google Calendar or use an existing one
   - Find the Calendar ID in the calendar settings
   - The Calendar ID looks like: `abcdefg123456@group.calendar.google.com`

5. **Share Your Calendar with the Service Account**:
   - Go to your Google Calendar
   - Click on the three dots next to your calendar and select "Settings and sharing"
   - Scroll down to "Share with specific people"
   - Click "Add people" and enter the service account email (it looks like `service-account-name@project-id.iam.gserviceaccount.com`)
   - Give the service account "Make changes to events" permission
   - Click "Send"

6. **Update Your .env File**:
   - Add the Google Calendar configuration variables to your .env file:

     ```
     GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"your-project-id",...}
     GOOGLE_CALENDAR_ID=your_google_calendar_id
     ```

   - Copy the entire content of the service account JSON file and paste it as the value for `GOOGLE_SERVICE_ACCOUNT_JSON`
   - Make sure to properly escape any quotes and newlines in the private key
   - You can use this Node.js script to properly format your service account JSON for .env:

     ```javascript
     const fs = require('fs');
     
     // Replace with your service account file path
     const serviceAccountPath = './your-service-account-key.json';
     
     try {
       const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
       
       // Convert to a properly escaped string for .env
       const envValue = JSON.stringify(serviceAccount).replace(/"/g, '\\"');
       
       console.log(`GOOGLE_SERVICE_ACCOUNT_JSON="${envValue}"`);
     } catch (error) {
       console.error('Error processing service account file:', error);
     }
     ```

Note: Using a service account provides more security than an API key and allows for both read and write operations on the calendar without making it public.

## Development Mode Options

The application includes several options to make development easier:

1. **DEV_AUTO_VERIFY=true**
   - Automatically verifies user accounts upon registration
   - No email verification needed

2. **DEV_SKIP_VERIFICATION=true**
   - Skips the email verification check when authenticating users
   - All users can log in regardless of verification status

3. **DEV_AUTO_VERIFY_ON_LOGIN=true**
   - If a user tries to log in with an unverified account, it will be automatically verified
   - Useful for testing without setting up email

## Running the Application

1. Start the backend server:

   ```bash
   cd server
   npm install
   npm run dev
   ```

2. Start the frontend:

   ```bash
   cd client
   npm install
   npm start
   ```

3. Access the application:
   - Frontend: <http://localhost:3000>
   - Backend API: <http://localhost:5000>

## Email Verification in Development

Even with auto-verification enabled, you can still test the email verification flow:

1. Set `DEV_AUTO_VERIFY=false` in your `.env` file
2. Register a new user
3. The registration success page will display a direct link to verify your email
4. Click the link to verify your account

## Setting Up SendGrid for Email

The application supports SendGrid for sending emails, which is recommended for production environments. Here's how to set it up:

1. **Create a SendGrid Account**:
   - Go to [SendGrid](https://sendgrid.com/) and sign up for a free account
   - The free tier includes 100 emails per day, which is sufficient for most development needs

2. **Create an API Key**:
   - In your SendGrid dashboard, navigate to Settings > API Keys
   - Click "Create API Key"
   - Give it a name (e.g., "Booking API Key")
   - Select "Restricted Access" and ensure it has permission to send emails
   - Click "Create & View"
   - Copy your API key (you'll only see it once)

3. **Verify a Sender Identity**:
   - In your SendGrid dashboard, navigate to Settings > Sender Authentication
   - You can either verify a single sender email or set up domain authentication
   - For testing, verifying a single sender email is sufficient
   - Follow the instructions to verify your email

4. **Update Your .env File**:

   ```
   SENDGRID_API_KEY=your_sendgrid_api_key
   SENDGRID_FROM_EMAIL=your_verified_sender@yourdomain.com
   ```

5. **Test Your SendGrid Integration**:
   - The application will automatically use SendGrid if the API key is present
   - Register a new user to test if the verification email is sent correctly

## Troubleshooting

### MongoDB Connection Issues

- Check your MongoDB connection string
- Ensure MongoDB is running (if using local installation)
- Verify your IP address is in the Atlas IP access list

### Email Configuration

- Email sending is optional in development mode
- If you want to test with SendGrid:
  1. Ensure your SENDGRID_API_KEY is correct
  2. Make sure you've verified your sender email
  3. Check the server logs for SendGrid error messages
- If you prefer using SMTP/Gmail for development:
  1. Set up a Gmail account or other email service
  2. For Gmail, you'll need to enable "Less secure app access" or use an App Password
  3. Update the EMAIL_* variables in your .env file

### Authentication Issues

- If you're having trouble logging in, check the server logs
- You can manually verify a user by setting `DEV_AUTO_VERIFY_ON_LOGIN=true`
- To reset all users, clear your MongoDB collection
