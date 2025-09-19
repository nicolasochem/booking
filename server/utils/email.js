const nodemailer = require('nodemailer');
const sgMail = require('@sendgrid/mail');

const sendEmail = async (options) => {
  // Check if SendGrid API key is configured
  if (process.env.SENDGRID_API_KEY) {
    // Use SendGrid
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    
    const msg = {
      to: options.to,
      from: process.env.SENDGRID_FROM_EMAIL || 'no-reply@fultonbooking.com',
      subject: options.subject,
      html: options.html,
    };
    
    try {
      await sgMail.send(msg);
      console.log('Email sent using SendGrid');
    } catch (error) {
      console.error('SendGrid email error:', error);
      if (error.response) {
        console.error(error.response.body);
      }
      throw error;
    }
  } else {
    // Fallback to traditional nodemailer (for development)
    console.warn('SendGrid API key not found, falling back to nodemailer');
    
    // Create a transporter
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    
    // Define email options
    const mailOptions = {
      from: `Fulton Booking <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html
    };
    
    // Send email
    await transporter.sendMail(mailOptions);
  }
};

module.exports = sendEmail;

