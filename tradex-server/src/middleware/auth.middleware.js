const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.header('Authorization') || req.headers['authorization'];
  console.log("Backend Auth Header:", authHeader);

  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided or malformed authorization header' });
  }

  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
  console.log("Extracted Token:", token);

  if (!token || token === 'undefined' || token === 'null') {
    return res.status(401).json({ error: 'Token missing from authorization header' });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.warn('JWT_SECRET is not set in environment variables!');
  }

  jwt.verify(token, secret, (err, decoded) => {
    if (err) {
      console.error("JWT Verify Error:", err.message);
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
    
    // Attach decoded user payload to req.user as specified in the Phase 8 requirements
    req.user = decoded; 
    next();
  });
};

module.exports = { verifyToken };
