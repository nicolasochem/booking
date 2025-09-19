const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('x-auth-token');
    
    // Check if no token
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }
    
    // Make sure we have a JWT_SECRET
    const jwtSecret = process.env.JWT_SECRET || 'dev_jwt_secret_do_not_use_in_production';
    
    // Verify token
    const decoded = jwt.verify(token, jwtSecret);
    
    // Add user from payload
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token, user not found' });
    }
    
    // Check if we should skip verification in development mode
    const skipVerification = process.env.NODE_ENV === 'development' && 
                            process.env.DEV_SKIP_VERIFICATION === 'true';
    
    if (!user.isVerified && !skipVerification) {
      return res.status(401).json({ message: 'Please verify your email address' });
    }
    
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

