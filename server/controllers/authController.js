const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/email');

// Register a new user
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Check if we're in development mode
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    // Generate verification token
    const verificationToken = crypto.randomBytes(20).toString('hex');
    
    // Create new user
    user = new User({
      email,
      password,
      verificationToken,
      // Auto-verify in development mode if DEV_AUTO_VERIFY is set to true
      isVerified: isDevelopment && process.env.DEV_AUTO_VERIFY === 'true'
    });
    
    await user.save();
    
    // Create verification URL
    const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;
    
    // In development mode with auto-verify, skip sending email
    if (!(isDevelopment && process.env.DEV_AUTO_VERIFY === 'true')) {
      try {
        // Send verification email
        await sendEmail({
          to: user.email,
          subject: 'Verify Your Email',
          html: `
            <h1>Verify Your Email Address</h1>
            <p>Thank you for registering with Fulton Booking. Please click the link below to verify your email address:</p>
            <a href="${verificationUrl}">Verify Email</a>
            <p>If you did not create this account, please ignore this email.</p>
          `
        });
      } catch (emailErr) {
        console.error('Failed to send verification email:', emailErr);
        // Continue with registration even if email fails
      }
    }
    
    // Customize response based on verification status
    if (isDevelopment && process.env.DEV_AUTO_VERIFY === 'true') {
      res.status(201).json({ 
        message: 'User registered and automatically verified in development mode.',
        verificationToken, // Include token for testing purposes
        devMode: true
      });
    } else {
      res.status(201).json({ 
        message: 'User registered. Please check your email to verify your account.',
        // Include direct verification link in development mode
        verificationLink: isDevelopment ? verificationUrl : undefined
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Verify email
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    
    // Find user with verification token
    const user = await User.findOne({ verificationToken: token });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid verification token' });
    }
    
    // Update user
    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();
    
    res.status(200).json({ message: 'Email verified successfully. You can now log in.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check if password is correct
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check if we're in development mode with DEV_SKIP_VERIFICATION
    const skipVerification = process.env.NODE_ENV === 'development' && 
                            process.env.DEV_SKIP_VERIFICATION === 'true';
    
    // Check if email is verified (unless in dev mode with skip verification)
    if (!user.isVerified && !skipVerification) {
      // If in development mode, provide the verification link in the response
      if (process.env.NODE_ENV === 'development') {
        // Auto-verify the user if DEV_AUTO_VERIFY_ON_LOGIN is true
        if (process.env.DEV_AUTO_VERIFY_ON_LOGIN === 'true') {
          user.isVerified = true;
          await user.save();
          
          console.log(`[DEV] Auto-verified user: ${user.email}`);
          
          // Continue with login after auto-verification
        } else {
          // Just provide the verification link
          const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${user.verificationToken}`;
          
          return res.status(400).json({ 
            message: 'Please verify your email before logging in',
            verificationLink: verificationUrl,
            devMode: true
          });
        }
      } else {
        return res.status(400).json({ message: 'Please verify your email before logging in' });
      }
    }
    
    // Make sure we have a JWT_SECRET
    const jwtSecret = process.env.JWT_SECRET || 'dev_jwt_secret_do_not_use_in_production';
    
    // Create and sign JWT
    const token = jwt.sign(
      { userId: user._id },
      jwtSecret,
      { expiresIn: '1d' }
    );
    
    res.status(200).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        isAdmin: user.isAdmin
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Request password reset
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    
    // Set token and expiry
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();
    
    // Create reset URL
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    
    // Send reset email
    await sendEmail({
      to: user.email,
      subject: 'Password Reset',
      html: `
        <h1>Reset Your Password</h1>
        <p>You requested a password reset. Please click the link below to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
        <p>This link is valid for 1 hour.</p>
      `
    });
    
    res.status(200).json({ message: 'Password reset email sent' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    
    // Find user with reset token and check if token is still valid
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }
    
    // Update password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    
    res.status(200).json({ message: 'Password reset successful. You can now log in with your new password.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.status(200).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

