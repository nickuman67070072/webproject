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
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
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
    // ถ้าล็อกอินแล้ว ให้แสดงหน้า index (หรือหน้าหลักที่คุณมีปุ่ม "เริ่มเรียนเลย")
    if (req.session.user) {
        res.render('login', { page: 'login' }); 
    } else {
        // ถ้ายังไม่ได้ล็อกอิน ค่อยแสดงหน้า login
        res.render('login', { page: 'login' });
    }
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
app.get('/addcss', (req, res) => {
    res.render('addcss', { page: 'addcss' });
});
app.get("/learncss", (req, res) => {
    cssDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err, rows) => {

            if (err) {
                console.log(err)
                return res.send("Database Error")
            }

            res.render("learncss", {
                lessons: rows,
                page: "learn",
                user: req.session.user
            })
        }
    )
})
app.get("/learnhtml", (req, res) => {

    lessonDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err, rows) => {

            if (err) {
                console.log(err)
                return res.send("Database Error")
            }

            res.render("learnhtml", {
                lessons: rows,
                page: "learn",
                user: req.session.user
            })
        }
    )

})
app.get("/learncssview/:id", (req, res) => {

    cssDB.all("SELECT * FROM lessons ORDER BY id ASC", [], (err, lessons) => {

        if (err) return res.send("Database error")

        cssDB.get(
            "SELECT * FROM lessons WHERE id = ?",
            [req.params.id],
            (err, currentLesson) => {

                if (err || !currentLesson) {
                    return res.send("Lesson not found")
                }

                res.render("learncssview", {
                    lessons: lessons,
                    lesson: currentLesson,
                    page: "learn",
                    user: req.session.user
                })
            }
        )
    })
})
app.get("/learnhtmlview/:id", (req, res) => {

    lessonDB.all("SELECT * FROM lessons ORDER BY id ASC", [], (err, lessons) => {

        if (err) return res.send("Database error")

        lessonDB.get(
            "SELECT * FROM lessons WHERE id = ?",
            [req.params.id],
            (err, currentLesson) => {

                if (err || !currentLesson) {
                    return res.send("Lesson not found")
                }

                res.render("learnhtmlview", {
                    lessons: lessons,
                    lesson: currentLesson,
                    page: "learn",          // ✅ เพิ่มอันนี้
                    user: req.session.user  // (เผื่อ nav ใช้)
                })
            }
        )
    })
})
app.get("/certificate/:course", (req, res) => {
    if (!req.session.user) return res.redirect("/login");

    const courseName = req.params.course; // รับชื่อคอร์ส เช่น "พื้นฐานการเขียน HTML"

    db.get(
        "SELECT firstname, lastname FROM users WHERE username = ?",
        [req.session.user.username],
        (err, user) => {
            if (err || !user) return res.send("ไม่พบข้อมูลผู้ใช้");

            // ตรวจสอบว่ามีชื่อ-นามสกุลไหม ถ้าไม่มีให้ใช้ Username แทนไปก่อน
            const fullname = (user.firstname && user.lastname) 
                ? `${user.firstname} ${user.lastname}` 
                : req.session.user.username;

            res.render("certificate", {
                name: fullname,
                course: courseName
            });
        }
    );
});
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.log(err);
        }
        res.redirect('/login'); // ออกจากระบบแล้วส่งไปหน้า Login
    });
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
/* =========================
   ROUTES สำหรับ PROFILE
========================= */

// หน้า Profile: ดึงข้อมูลผู้ใช้จาก DB มาแสดง
app.get('/profile', (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const sql = `SELECT * FROM users WHERE username = ?`;
    db.get(sql, [req.session.user.username], (err, row) => {
        // ถ้าหาไม่เจอ หรือ Error ให้ส่ง Object เปล่าไปก่อนเพื่อไม่ให้หน้าเว็บพัง
        if (err || !row) {
            return res.render('profile', { userData: {} }); 
        }
        const allCourses = [
            { id: 'html', name: 'พื้นฐานการเขียน HTML', progress: row.html_level || 0, icon: 'https://cdn-icons-png.flaticon.com/512/732/732212.png' },
            { id: 'css', name: 'พื้นฐานการเขียน CSS', progress: row.css_level || 0, icon: 'https://cdn-icons-png.flaticon.com/512/732/732190.png' },
            { id: 'js', name: 'JavaScript สำหรับเริ่มต้น', progress: row.java_level || 0, icon: 'https://cdn-icons-png.flaticon.com/512/5968/5968292.png' },
            { id: 'java', name: 'JavaScript สำหรับเริ่มต้น', progress: row.c_level || 0, icon: 'https://cdn-icons-png.flaticon.com/512/5968/5968292.png' },
            { id: 'c', name: 'JavaScript สำหรับเริ่มต้น', progress: row.python_level || 0, icon: 'https://cdn-icons-png.flaticon.com/512/5968/5968292.png' }
        ];
        // ส่ง row (ที่มี html_progress, css_progress) ไปที่ EJS
        res.render('profile', { userData: row ,courses: allCourses, page: 'profile'});
    });
});

// API สำหรับ Auto Save (เรียกใช้ผ่าน Fetch ในหน้าบ้าน)
app.post('/update-profile', (req, res) => {
    if (!req.session.user) return res.json({ success: false });

    const { firstname, lastname, profile_img } = req.body;
    const username = req.session.user.username;

    const sql = `UPDATE users SET firstname = ?, lastname = ?, profile_img = ? WHERE username = ?`;
    db.run(sql, [firstname, lastname, profile_img, username], function(err) {
        if (err) return res.json({ success: false });
        res.json({ success: true });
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
const cssDB = new sqlite3.Database('./addcss.db', (err)=>{
    if(err){
        console.log("CSS DB error:", err.message);
    } else {
        console.log("Connected to CSS lessons database");
    }
});
const lessonDB = new sqlite3.Database('./addhtml.db', (err)=>{
    if(err){
        console.log("Lesson DB error:", err.message);
    } else {
        console.log("Connected to lessons database");
    }
});
app.post("/add-lesson", (req, res) => {
    const { title, content, quizzes } = req.body

    lessonDB.run(
    `INSERT INTO lessons (title, content) VALUES (?, ?)`,
    [title, content],
    function(err) {

        if (err) {
            console.log(err.message)
            return res.status(500).json({ success:false })
        }

        const lessonId = this.lastID

        if (quizzes && quizzes.length > 0) {

            quizzes.forEach(q => {

                lessonDB.run(
                    `INSERT INTO quizzes 
                    (lesson_id, question, image, options, correct_answer) VALUES (?, ?, ?, ?, ?)`,
                    [
                        lessonId,
                        q.question,
                        q.image || null,
                        JSON.stringify(q.options),
                        q.correct
                    ],
                    (err) => {
                        if (err) {
                            console.log("Quiz insert error:", err)
                        }
                    }
                )

            })

        }

        res.json({
            success: true,
            id: lessonId
        })
    }
    )
})
app.post("/add-css-lesson", (req, res) => {

    const { title, content } = req.body

    cssDB.run(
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
app.delete("/delete-css-lesson/:id", (req, res) => {

    cssDB.run("DELETE FROM lessons WHERE id = ?", [req.params.id], (err)=>{
        if(err) return res.json({success:false})
        res.json({success:true})
    })
})
app.put("/update-css-lesson/:id", (req, res) => {

    const { title, content } = req.body

    cssDB.run(
        "UPDATE lessons SET title = ?, content = ? WHERE id = ?",
        [title, content, req.params.id],
        function(err){

            if(err) return res.json({ success:false })

            res.json({ success:true })
        }
    )
})
app.delete("/delete-lesson/:id", (req, res) => {

    const id = parseInt(req.params.id)

    lessonDB.serialize(() => {

        lessonDB.run(
            "DELETE FROM quizzes WHERE lesson_id = ?",[id],
            function(err){
                if(err){
                    console.log(err)
                    return res.json({success:false})
                }

                lessonDB.run(
                    "DELETE FROM lessons WHERE id = ?",
                    [id],
                    function(err){

                        if(err){
                            console.log(err)
                            return res.json({success:false})
                        }

                        lessonDB.run(
                            "UPDATE lessons SET id = id - 1 WHERE id > ?",[id]
                        )

                        lessonDB.run(
                            "UPDATE quizzes SET lesson_id = lesson_id - 1 WHERE lesson_id > ?",[id]
                        )

                        lessonDB.run("DELETE FROM sqlite_sequence WHERE name='lessons'")
                        lessonDB.run("DELETE FROM sqlite_sequence WHERE name='quizzes'")

                        res.json({ success:true })
                    }
                )
            }
        )

    })
})
app.get("/lessons-css", (req, res) => {

    cssDB.all("SELECT * FROM lessons ORDER BY id ASC", [], (err, rows) => {

        if (err) return res.json([])

        res.json(rows)
    })
})
app.get("/lesson-css/:id", (req, res) => {

    cssDB.get(
        "SELECT * FROM lessons WHERE id = ?",
        [req.params.id],
        (err, row) => {
            if (err || !row) return res.json({})
            res.json(row)
        }
    )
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
            lessonDB.all(
                "SELECT * FROM quizzes WHERE lesson_id = ?",
                [req.params.id],
                (err, quizzes) => {

                    if (err) quizzes = []

                    res.json({
                        row,
                        quizzes: quizzes
                    })
                }
            )
        }
    )
})
app.put("/update-lesson/:id", (req, res) => {

    const { title, content, quizzes } = req.body

    lessonDB.run(
        "UPDATE lessons SET title = ?, content = ? WHERE id = ?",
        [title, content, req.params.id],
        function(err){

            if(err) return res.json({ success:false })
             if (quizzes && quizzes.length > 0) {

                quizzes.forEach(q => {
                    if (q.id) {

                        lessonDB.run(
                            `UPDATE quizzes SET question = ?, image = ?, options = ?, correct_answer = ? WHERE id = ?`,
                            [
                                q.question,
                                q.image || null,
                                JSON.stringify(q.options),
                                q.correct,
                                q.id
                            ]
                        )
                    } 

                    else {

                        lessonDB.run(
                            `INSERT INTO quizzes (lesson_id, question, image, options, correct_answer) VALUES (?, ?, ?, ?, ?)`,
                            [
                                req.params.id,
                                q.question,
                                q.image || null,
                                JSON.stringify(q.options),
                                q.correct
                            ]
                        )

                    }

                })

            }

            res.json({ success:true })
        }
    )
})

app.get('/startquiz/:lessonId', (req, res) => {

    lessonDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes) => {

            if (err) return res.send("Database error")

            res.render("startquiz", {
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: 'startquiz'
            })
        }
    )
})

app.get('/quiz/:lessonId', (req,res)=>{

    lessonDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes)=>{

            if(err || quizzes.length === 0){
                return res.send("ไม่พบคำถาม")
            }

            res.render("quizhtml",{
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: "quiz"
            })

        }
    )

})
/* =========================
   START SERVER
========================= */
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});