const express = require('express');
const session = require('express-session');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const port = 3000;

/* =========================
   DATABASE
========================= */
const db = new sqlite3.Database('./users.db', (err) => {
    if (err) {
        console.error("Database connection error:", err.message);
    } else {
        console.log("Connected to SQLite database");
    }
});

/* =========================
   MIDDLEWARE
========================= */
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(session({
    secret: 'your-secret-key-for-your-store', 
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60000 }
}));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

/* =========================
   GET ROUTES (ของเดิมคุณ)
========================= */
app.get('/', (req, res) => {
    res.render('login', { page: 'login' });
});

app.get('/login', (req, res) => {
    res.render('login', { page: 'login' });
});

app.get('/register', (req, res) => {
    res.render('register', { page: 'register' });
});

app.get('/learn', (req, res) => {
    res.render('learn', { page: 'learn' });
});

app.get('/learnadmin', (req, res) => {
    res.render('learnadmin', { page: 'learnadmin' });
});

app.get('/membership', (req, res) => {
    res.render('member', { page: 'member' });
});

app.get('/premium-reg', (req, res) => {
    res.render('premium-reg', { page: 'premium-reg' });
});

app.get('/addhtml', (req, res) => {
    res.render('addhtml', { page: 'addhtml' });
});
/* =========================
   POST ROUTES (เพิ่มใหม่)
========================= */

/* ===== REGISTER ===== */
app.post('/register', (req, res) => {
    const { username, password, confirm } = req.body;

    if (!username || !password || !confirm) {
        return res.json({
            success: false,
            message: "กรุณากรอกข้อมูลให้ครบ"
        });
    }

    if (password !== confirm) {
        return res.json({
            success: false,
            message: "รหัสผ่านไม่ตรงกัน"
        });
    }

    const sql = `INSERT INTO users (username, password) VALUES (?, ?)`;

    db.run(sql, [username, password], function (err) {
        if (err) {
            return res.json({
                success: false,
                message: "Username ซ้ำ หรือเกิดข้อผิดพลาด"
            });
        }

        console.log("User registered:", username);

        res.json({
            success: true,
            message: "สมัครสมาชิกสำเร็จ"
        });
    });
});


/* ===== LOGIN ===== */
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const sql = `SELECT * FROM users WHERE username = ? AND password = ?`;

    db.get(sql, [username, password], (err, row) => {
        if (row) {
            req.session.user = {
                username: row.username,
                role: row.role
            };
            res.json({ success: true });
        } else {
            res.json({ success: false, message: "Username หรือ Password ไม่ถูกต้อง" });
        }
    });
});

/* ===== FORGOT PASSWORD ===== */
app.post('/forgot', (req, res) => {
    const { username, newpassword } = req.body;

    if (!username || !newpassword) {
        return res.json({
            success: false,
            message: "กรุณากรอกข้อมูลให้ครบ"
        });
    }

    const sql = `UPDATE users SET password = ? WHERE username = ?`;

    db.run(sql, [newpassword, username], function (err) {
        if (err) {
            return res.json({
                success: false,
                message: "เกิดข้อผิดพลาด"
            });
        }

        if (this.changes === 0) {
            return res.json({
                success: false,
                message: "ไม่พบผู้ใช้งาน"
            });
        }

        console.log("Password updated:", username);

        res.json({
            success: true,
            message: "เปลี่ยนรหัสผ่านสำเร็จ"
        });
    });
});

/* ===== UPDATE ROLE ===== */
app.post('/update-role/:role', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/register');
    }

    const role = req.params.role;
    const username = req.session.user.username;

    const sql = `UPDATE users SET role = ? WHERE username = ?`;

    db.run(sql, [role, username], function (err) {
        if (err) {
            return res.send("Database error");
        }

        req.session.user.role = role;

        console.log(`Role updated for ${username}: ${role}`);

        if (role === 'premium') {
                return res.redirect('/premium-reg');
        } else {
            return res.redirect('/');
        }
    });
});

const lessonDB = new sqlite3.Database('./addhtml.db', (err)=>{
    if(err){
        console.log("Lesson DB error:", err.message);
    } else {
        console.log("Connected to lessons database");
    }
});
app.post("/add-lesson", (req, res) => {
    const { title, content } = req.body

    lessonDB.run(
    `INSERT INTO lessons (title, content) VALUES (?, ?)`,
    [title, content],
    function(err) {

        if (err) {
            console.log(err.message)
            return res.status(500).json({ success:false })
        }

        res.json({
            success: true,
            id: this.lastID
        })
    }
    )
})

app.delete("/delete-lesson/:id", (req, res) => {

    lessonDB.run("DELETE FROM lessons WHERE id = ?", [req.params.id], (err)=>{
        if(err) return res.json({success:false})
        res.json({success:true})
    })
})
app.get("/lessons", (req, res) => {

    lessonDB.all("SELECT * FROM lessons ORDER BY id ASC", [], (err, rows) => {

        if (err) return res.json([])

        res.json(rows)
    })
})
app.get("/lesson/:id", (req, res) => {

    lessonDB.get(
        "SELECT * FROM lessons WHERE id = ?",
        [req.params.id],
        (err, row) => {
            if (err || !row) return res.json({})
            res.json(row)
        }
    )
})
app.put("/update-lesson/:id", (req, res) => {

    const { title, content } = req.body

    lessonDB.run(
        "UPDATE lessons SET title = ?, content = ? WHERE id = ?",
        [title, content, req.params.id],
        function(err){

            if(err) return res.json({ success:false })

            res.json({ success:true })
        }
    )
})
/* =========================
   START SERVER
========================= */
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});