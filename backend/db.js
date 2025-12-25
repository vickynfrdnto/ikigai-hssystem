const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',      // Sesuaikan dengan user MySQL Anda
  password: '',      // Sesuaikan dengan password MySQL Anda
  database: 'ikigai_db'
});

db.connect((err) => {
  if (err) {
    console.error('Koneksi database gagal: ' + err.stack);
    return;
  }
  console.log('Terhubung ke database MySQL.');
});

module.exports = db;