const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'គ្មានសិទ្ធិចូលប្រើទេ! សូមភ្ជាប់ Token ជាមុនសិន។'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // ផ្ទុក { id, role }
    next();
  } catch (err) {
    return res.status(403).json({
      success: false,
      message: 'Token មិនត្រឹមត្រូវ ឬហួសសុពលភាពហើយ!'
    });
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'បដិសេធសិទ្ធិ! មានតែ Admin ប៉ុណ្ណោះទើបអាចធ្វើសកម្មភាពនេះបាន។'
      });
    }
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };