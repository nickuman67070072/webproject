const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const session = require('express-session');

const app = express();
const port = 3000;

// ===== Middleware =====
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: true
}));

// ทำให้ทุกหน้าเรียก user ได้
app.use((req, res, next) => {
    res.locals.user = req.session.user;
    res.locals.request = req;
    next();
});

// ===== Connect Database =====
const db = new sqlite3.Database('./User.db', (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log("Connected to User.db");
    }
});

// ===== Create Table =====
db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        email TEXT
    )
`);

// ===== Routes =====

// Home
app.get('/', (req, res) => {
    res.render('home');
});

// Login Page
// เปิดหน้า Login/Register หน้าเดียว
app.get('/login', (req, res) => {
    res.render('register');
});

app.get('/register', (req, res) => {
    res.render('register');
});

// Learn Page (ต้อง login ก่อน)
app.get('/learn', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    res.render('learn');
});

// ===== Register =====
app.post('/register', (req, res) => {
    const { username, password, email } = req.body;

    const sql = `INSERT INTO users (username, password, email) VALUES (?, ?, ?)`;

    db.run(sql, [username, password, email], function(err) {
        if (err) {
            return res.render('register', { error: "Username ซ้ำ" });
        }
        res.redirect('/login');
    });
});

// ===== Login =====
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const sql = `SELECT * FROM users WHERE username = ? AND password = ?`;

    db.get(sql, [username, password], (err, row) => {
        if (err) {
            return res.send("เกิดข้อผิดพลาด");
        }

        if (row) {
            req.session.user = row.username;   // เก็บ session
            res.redirect('/learn');            // 🔥 เด้งไป learn
        } else {
            res.send("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
        }
    });
});
// ===== Forgot Password =====
app.post('/forgot', (req, res) => {
    const { username, newpassword } = req.body;

    const sql = `UPDATE users SET password = ? WHERE username = ?`;

    db.run(sql, [newpassword, username], function(err) {
        if (err) {
            return res.send("เกิดข้อผิดพลาด");
        }

        if (this.changes > 0) {
            // ✅ เปลี่ยนรหัสสำเร็จ → เด้งกลับ login
            res.redirect('/login');
        } else {
            res.send("ไม่พบชื่อผู้ใช้นี้");
        }
    });
});

// ===== Logout =====
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// ===== Start Server =====
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});