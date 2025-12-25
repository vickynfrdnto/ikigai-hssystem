const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// MIDDLEWARE
app.use(cors()); 
app.use(express.json());

// DATABASE CONNECTION
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Kosongkan jika menggunakan XAMPP default
    database: 'ikigai_db'
});

db.connect(err => {
    if (err) {
        console.error('Database mati! Pastikan XAMPP MySQL sudah START.', err);
    } else {
        console.log('Database MySQL IKIGAI Terhubung!');
    }
});

// --- 1. AUTHENTICATION & PROFILE ---

// Root Check
app.get('/', (req, res) => {
    res.send('API IKIGAI Running...');
});

// Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT id, name, email, role, phone, status, last_login FROM users WHERE email = ? AND password = ?";
    db.query(sql, [email, password], (err, results) => {
        if (err) return res.status(500).json({ message: "Server error" });
        if (results.length > 0) {
            res.json({ success: true, user: results[0] });
        } else {
            res.status(401).json({ success: false, message: "Email atau Password salah" });
        }
    });
});

// Get Profile Dinamis (Fix error 404 & Unexpected Token)
app.get('/api/profile/:id', (req, res) => {
    const { id } = req.params;
    db.query("SELECT id, employee_code, name, role, email, phone, last_login FROM users WHERE id = ?", [id], (err, results) => {
        if (err) return res.status(500).send(err);
        if (results.length === 0) return res.status(404).json({ message: "User tidak ditemukan" });
        res.json(results[0]);
    });
});

// Reset Password
app.post('/api/reset-password', (req, res) => {
    const { email, phone, newPassword } = req.body;
    const checkSql = "SELECT * FROM users WHERE email = ? AND phone = ?";
    db.query(checkSql, [email, phone], (err, results) => {
        if (err) return res.status(500).json({ message: "Server error" });
        if (results.length > 0) {
            const updateSql = "UPDATE users SET password = ? WHERE email = ?";
            db.query(updateSql, [newPassword, email], (err, result) => {
                if (err) return res.status(500).json({ message: "Gagal update password" });
                res.json({ success: true, message: "Password berhasil diperbarui!" });
            });
        } else {
            res.status(404).json({ success: false, message: "Data tidak cocok!" });
        }
    });
});

// --- 2. USERS MANAGEMENT (MASTERS) ---

app.get('/api/users', (req, res) => {
    db.query("SELECT id, employee_code, name, email, role, status, last_login FROM users", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/api/users', (req, res) => {
    const { employee_code, name, email, password, role, status } = req.body;
    const sql = "INSERT INTO users (employee_code, name, email, password, role, status) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(sql, [employee_code, name, email, password, role, status || 'Active'], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "User berhasil ditambahkan", id: result.insertId });
    });
});

app.put('/api/users/:id', (req, res) => {
    const { name, email, status, employee_code, role } = req.body;
    const sql = "UPDATE users SET name = ?, email = ?, status = ?, employee_code = ?, role = ? WHERE id = ?";
    db.query(sql, [name, email, status, employee_code, role, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "User berhasil diperbarui" });
    });
});

app.delete('/api/users/:id', (req, res) => {
    db.query("DELETE FROM users WHERE id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "User berhasil dihapus" });
    });
});

// --- 3. SCHEDULES (ADMIN & THERAPIST) ---

// Get All Schedules (Untuk Admin Dashboard)
app.get('/api/schedules', (req, res) => {
    db.query("SELECT * FROM schedules ORDER BY treatment_date DESC, time_start ASC", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// Save New Schedule
app.post('/api/schedules', (req, res) => {
    const { therapist, customer, mobile, treatment1, treatment2, treatment3, notes, date, timeStart, timeFinish, totalDuration } = req.body;
    const sql = "INSERT INTO schedules (therapist, customer, mobile, treatment1, treatment2, treatment3, notes, treatment_date, time_start, time_finish, total_duration) VALUES (?,?,?,?,?,?,?,?,?,?,?)";
    db.query(sql, [therapist, customer, mobile, treatment1, treatment2 || "-", treatment3 || "-", notes || "", date, timeStart, timeFinish, totalDuration], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Schedule saved", id: result.insertId });
    });
});

// Get Therapist Schedules (Hanya hari ini)
app.get('/api/therapist-schedules/:name', (req, res) => {
    const therapistName = req.params.name;
    const sql = "SELECT * FROM schedules WHERE LOWER(therapist) = LOWER(?) ORDER BY time_start ASC";
    db.query(sql, [therapistName], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// Complete Session
app.patch('/api/schedules/complete/:id', (req, res) => {
    const { id } = req.params;
    db.query("UPDATE schedules SET status = 'Done' WHERE id = ?", [id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true, message: "Session marked as Done" });
    });
});

app.delete('/api/schedules/:id', (req, res) => {
    db.query("DELETE FROM schedules WHERE id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Schedule deleted" });
    });
});

// --- 4. TREATMENTS (MASTERS) ---

app.get('/api/treatments', (req, res) => {
    db.query("SELECT * FROM treatments", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

app.post('/api/treatments', (req, res) => {
    const { menu, duration } = req.body;
    db.query("INSERT INTO treatments (menu, duration) VALUES (?, ?)", [menu, duration], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true });
    });
});

app.delete('/api/treatments/:id', (req, res) => {
    db.query("DELETE FROM treatments WHERE id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true });
    });
});

// START SERVER
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Backend IKIGAI jalan di http://localhost:${PORT}`);
});

// Endpoint Baru: Mendukung filter berdasarkan Nama dan Role
app.get('/api/therapist-schedules/:name/:role', (req, res) => {
    const { name, role } = req.params;
    
    let sql;
    let params;

    // Logika: Jika Admin, lihat semua. Jika Therapist, lihat miliknya sendiri.
    if (role === 'Admin' || role === 'Kasir') {
        sql = "SELECT * FROM schedules ORDER BY treatment_date DESC, time_start ASC";
        params = [];
    } else {
        sql = "SELECT * FROM schedules WHERE therapist = ? ORDER BY treatment_date DESC, time_start ASC";
        params = [name];
    }

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("SQL Error:", err);
            return res.status(500).json(err);
        }
        res.json(results);
    });
});

// Get Semua Barang
app.get('/api/items', (req, res) => {
    db.query("SELECT * FROM items", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// Post Order Baru
app.post('/api/orders', (req, res) => {
    const { item_id, employee_name, quantity } = req.body;
    const sql = "INSERT INTO orders (item_id, employee_name, quantity) VALUES (?, ?, ?)";
    db.query(sql, [item_id, employee_name, quantity], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true, message: "Pesanan berhasil dikirim" });
    });
});

// Get Histori Order (Untuk Dashboard)
app.get('/api/orders', (req, res) => {
    const sql = `
        SELECT orders.*, items.item_name 
        FROM orders 
        JOIN items ON orders.item_id = items.id 
        ORDER BY order_date DESC`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// Tambah Barang Baru
app.post('/api/items', (req, res) => {
    const { item_name, category, stock, unit } = req.body;
    db.query("INSERT INTO items (item_name, category, stock, unit) VALUES (?,?,?,?)", 
    [item_name, category, stock, unit], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true });
    });
});

// Update Barang
app.put('/api/items/:id', (req, res) => {
    const { item_name, category, stock, unit } = req.body;
    db.query("UPDATE items SET item_name=?, category=?, stock=?, unit=? WHERE id=?", 
    [item_name, category, stock, unit, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true });
    });
});

// Ambil daftar barang
app.get('/api/items', (req, res) => {
    db.query("SELECT * FROM items", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Gagal ambil data barang" });
        }
        res.json(results || []); // Pastikan selalu kirim array, minimal array kosong
    });
});

// Ambil daftar order dengan JOIN
app.get('/api/orders', (req, res) => {
    const sql = `
        SELECT orders.*, items.item_name 
        FROM orders 
        LEFT JOIN items ON orders.item_id = items.id 
        ORDER BY order_date DESC`;
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Gagal ambil data order" });
        }
        res.json(results || []);
    });
});

// Get Users by Role (untuk dropdown Terapis & Kasir)
app.get('/api/users/by-role/:role', (req, res) => {
    db.query("SELECT name FROM users WHERE role = ? AND status = 'Active'", [req.params.role], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// Simpan Log Inventory
app.post('/api/inventory-logs', (req, res) => {
    const { no_pemesanan, therapist_name, witness_out, witness_in, items_data } = req.body;
    const sql = "INSERT INTO inventory_logs (no_pemesanan, therapist_name, witness_out, witness_in, items_data) VALUES (?,?,?,?,?)";
    db.query(sql, [no_pemesanan, therapist_name, witness_out, witness_in, JSON.stringify(items_data)], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true });
    });
});

// Get Log Inventory
app.get('/api/inventory-logs', (req, res) => {
    db.query("SELECT * FROM inventory_logs ORDER BY created_at DESC", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// Endpoint untuk Update History Checklist
app.put('/api/inventory-logs/:id', (req, res) => {
    const logId = req.params.id;
    const { items_data } = req.body;

    // Pastikan data di-stringify sebelum masuk ke MySQL (karena tipe kolom JSON/Text)
    const sql = "UPDATE inventory_logs SET items_data = ? WHERE id = ?";
    
    db.query(sql, [JSON.stringify(items_data), logId], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Gagal update database" });
        }
        res.json({ success: true, message: "Log updated successfully" });
    });
});

// Endpoint untuk Update Status (Cancel/Active)
app.put('/api/schedules/:id', (req, res) => {
    const { status } = req.body;
    const { id } = req.params;
    const sql = "UPDATE schedules SET status = ? WHERE id = ?";
    
    db.query(sql, [status, id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ success: true, message: "Status updated" });
    });
});

app.use(express.json());