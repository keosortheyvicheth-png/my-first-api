const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// ១. ចុះឈ្មោះគណនីថ្មី (POST /api/auth/register)
exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'សូមបំពេញ username, email និង password ឱ្យបានគ្រប់គ្រាន់!'
      });
    }

    // បំប្លែង Password ទៅជា Hash សម្ងាត់ (10 ជុំ)
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [username, email, hashedPassword]);

    res.status(201).json({
      success: true,
      message: 'បង្កើតគណនីបានជោគជ័យ!',
      data: { id: result.insertId, username, email }
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Email នេះត្រូវបានប្រើប្រាស់រួចហើយ!'
      });
    }
    next(err);
  }
};

// ២. ចូលប្រើប្រាស់គណនី (POST /api/auth/login)
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'សូមបញ្ចូល email និង password!'
      });
    }

    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email ឬ Password មិនត្រឹមត្រូវទេ!'
      });
    }

    const user = users[0];

    // ផ្ទៀងផ្ទាត់ Password ដើម ជាមួយ Hash ក្នុង MySQL
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email ឬ Password មិនត្រឹមត្រូវទេ!'
      });
    }

    // បង្កើត JWT Token សម្រាប់ឱ្យ User កាន់ប្រើ
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(200).json({
      success: true,
      message: 'ចូលប្រើប្រាស់បានជោគជ័យ!',
      token
    });
  } catch (err) {
    next(err);
  }
};