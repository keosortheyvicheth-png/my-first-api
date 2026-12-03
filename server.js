require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./src/routes/authRoutes');
const productRoutes = require('./src/routes/productRoutes');

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

// ១. ការពារ HTTP Headers និងបើកសិទ្ធិ CORS
app.use(helmet());
app.use(cors());

// ២. កម្រិតចំនួន Request ទូទៅ (អនុញ្ញាត 100 ដងក្នុង 15 នាទីសម្រាប់ 1 IP)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'អ្នកបានផ្ញើសំណើច្រើនពេកហើយ! សូមរង់ចាំ ១៥ នាទីទៀត។'
  }
});
app.use('/api', generalLimiter);

// ៣. កម្រិតតឹងរ៉ឹងពិសេសសម្រាប់ Login (ការពារការទាយ Password)
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 នាទី
  max: 5, // សាកល្បងបានត្រឹម 5 ដងប៉ុណ្ណោះ
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'អ្នកព្យាយាម Login ខុសច្រើនដងពេកហើយ! សូមរង់ចាំ ១០ នាទីទៀត។'
  }
});
app.use('/api/auth/login', loginLimiter);

app.use(express.json());

// ផ្លូវ API ទាំងអស់
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// ចាប់ផ្លូវ URL ដែលរកមិនឃើញ (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `រកមិនឃើញផ្លូវ ${req.originalUrl} នេះនៅលើ Server ទេ!`
  });
});

// ចាប់ Error ទាំងអស់ (រួមទាំងករណីវាយ JSON ខុសទម្រង់)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'ទម្រង់ទិន្នន័យ JSON មិនត្រឹមត្រូវទេ!'
    });
  }
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'មានបញ្ហាបច្ចេកទេសនៅលើ Server!'
  });
});

app.listen(PORT, () => {
  console.log(`Server ដើរនៅលើ http://localhost:${PORT}`);
});