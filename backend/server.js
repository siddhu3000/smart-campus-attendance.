const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
app.use(express.json());
app.use(cors());

// DATABASE CONNECTION
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '', // Ensure this matches your local MySQL password
    database: 'campus_attendance'
});

// TEST CONNECTION
pool.getConnection()
    .then(() => console.log("✅ Successfully connected to MySQL"))
    .catch(err => console.error("❌ MySQL Connection Failed:", err.code));

// --- REGISTER ROUTE (Fixes your 404 Error) ---
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Check if user already exists
        const [exists] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (exists.length > 0) return res.status(400).json({ msg: "User already exists" });

        // Hash the password for security
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Save new user to MySQL (The 'Create' in CRUD)
        await pool.query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', 
            [name, email, hashedPassword, role || 'student']
        );

        res.status(201).json({ msg: "Registration successful!" });
    } catch (err) {
        console.error("REGISTER ERROR:", err.message);
        res.status(500).json({ msg: "Server error", detail: err.message });
    }
});

// --- LOGIN ROUTE ---
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        
        if (rows.length === 0) return res.status(401).json({ msg: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, rows[0].password);
        if (!isMatch) return res.status(401).json({ msg: "Invalid credentials" });

        res.json({ msg: "Login successful", user: { name: rows[0].name, role: rows[0].role } });
    } catch (err) {
        console.error("LOGIN ERROR:", err.message);
        res.status(500).json({ msg: "Server error" });
    }
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));



app.post('/api/attendance', async (req, res) => {
    const { email, sessionId } = req.body;
    try {
        // Prevent duplicate attendance for the same session
        const [exists] = await pool.query('SELECT * FROM attendance WHERE user_email = ? AND session_id = ?', [email, sessionId]);
        if (exists.length > 0) return res.status(400).json({ msg: "Attendance already marked for this session" });

        await pool.query('INSERT INTO attendance (user_email, session_id) VALUES (?, ?)', [email, sessionId]);
        res.json({ msg: "Attendance recorded!" });
    } catch (err) {
        res.status(500).json({ msg: "Database error" });
    }
});


// GET ATTENDANCE FOR A SPECIFIC SESSION
app.get('/api/attendance/:sessionId', async (req, res) => {
    const { sessionId } = req.params;
    try {
        const [rows] = await pool.query(
            `SELECT 
                COALESCE(users.name, 'Unknown Student') AS name, 
                attendance.user_email, 
                attendance.scan_time 
             FROM attendance 
             LEFT JOIN users ON LOWER(TRIM(attendance.user_email)) = LOWER(TRIM(users.email)) 
             WHERE attendance.session_id = ? 
             ORDER BY attendance.scan_time DESC`, 
            [sessionId]
        );
        res.json(rows);
    } catch (err) {
        console.error("SQL Error:", err.message);
        res.status(500).json({ msg: "Database error" });
    }
});