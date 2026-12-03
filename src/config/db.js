const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl:
    process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// តេស្តការតភ្ជាប់ភ្លាមៗពេលបើក Server
pool
  .getConnection()
  .then((connection) => {
    console.log("ភ្ជាប់ទៅកាន់ MySQL Database បានជោគជ័យ!ok");
    connection.release();
  })
  .catch((err) => {
    console.error("noបរាជ័យក្នុងការភ្ជាប់ MySQL:", err.message);
  });

module.exports = pool;
