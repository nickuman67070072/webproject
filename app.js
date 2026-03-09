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

    if (!req.session.user) {
        return res.redirect('/login');
    }

    if (req.session.user.role === "admin") {
        return res.redirect('/learnadmin');
    }

    // ถ้าเป็น user ปกติ
    res.render('learn', { page: 'learn' });
});

app.get('/learnadmin', requireAdmin, (req, res) => {
    res.render('learnadmin', { page: 'learnadmin' });
});

app.get('/membership', (req, res) => {
    res.render('member', { page: 'member' });
});

app.get('/premium-reg', (req, res) => {
    res.render('premium-reg', { page: 'premium-reg' });
});

app.get('/addhtml', requireAdmin, (req, res) => {
    res.render('addhtml', { page: 'addhtml' });
});
app.get('/addcss', requireAdmin, (req, res) => {
    res.render('addcss', { page: 'addcss' });
});
app.get('/addjava', requireAdmin, (req, res) => {
    res.render('addjava', { page: 'addjava' });
});
app.get('/addpython', requireAdmin, (req, res) => {
    res.render('addpython', { page: 'addpython' });
});
app.get('/addc', requireAdmin, (req, res) => {
    res.render('addc', { page: 'addc' });
});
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
app.get("/learnc", (req, res) => {

    cDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err, rows) => {

            if (err) {
                console.log(err)
                return res.send("Database Error")
            }

            res.render("learnc", {
                lessons: rows,
                page: "learn",
                user: req.session.user
            })
        }
    )

})
app.get("/learnjava", (req, res) => {

    javaDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err, rows) => {

            if (err) {
                console.log(err)
                return res.send("Database Error")
            }

            res.render("learnjava", {
                lessons: rows,
                page: "learn",
                user: req.session.user
            })
        }
    )

})
app.get("/learnpython", (req, res) => {

    pythonDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err, rows) => {

            if (err) {
                console.log(err)
                return res.send("Database Error")
            }

            res.render("learnpython", {
                lessons: rows,
                page: "learn",
                user: req.session.user
            })
        }
    )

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

                // ⭐ เช็ค premium ตรงนี้
                if (currentLesson.premium == 1) {

                    if (!req.session.user || 
                       (req.session.user.role !== "premium" && req.session.user.role !== "admin")) {
                        return res.send("บทเรียนนี้สำหรับ Premium เท่านั้น")
                    }

                }

                // ⭐ render เหมือนเดิม
                res.render("learnhtmlview", {
                    lessons: lessons,
                    lesson: currentLesson,
                    page: "learn",
                    user: req.session.user
                })
            }
        )
    })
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

                if (currentLesson.premium == 1) {

                    if (!req.session.user || 
                       (req.session.user.role !== "premium" && req.session.user.role !== "admin")) {
                        return res.send("บทเรียนนี้สำหรับ Premium เท่านั้น")
                    }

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
app.get("/learncview/:id", (req, res) => {

    cDB.all("SELECT * FROM lessons ORDER BY id ASC", [], (err, lessons) => {

        if (err) return res.send("Database error")

        cDB.get(
            "SELECT * FROM lessons WHERE id = ?",
            [req.params.id],
            (err, currentLesson) => {

                if (err || !currentLesson) {
                    return res.send("Lesson not found")
                }

                if (currentLesson.premium == 1) {

                    if (!req.session.user || 
                       (req.session.user.role !== "premium" && req.session.user.role !== "admin")) {
                        return res.send("บทเรียนนี้สำหรับ Premium เท่านั้น")
                    }

                }

                res.render("learncview", {
                    lessons: lessons,
                    lesson: currentLesson,
                    page: "learn",
                    user: req.session.user
                })
            }
        )
    })
})
app.get("/learnjavaview/:id", (req, res) => {

    javaDB.all("SELECT * FROM lessons ORDER BY id ASC", [], (err, lessons) => {

        if (err) return res.send("Database error")

        javaDB.get(
            "SELECT * FROM lessons WHERE id = ?",
            [req.params.id],
            (err, currentLesson) => {

                if (err || !currentLesson) {
                    return res.send("Lesson not found")
                }

                if (currentLesson.premium == 1) {

                    if (!req.session.user || 
                       (req.session.user.role !== "premium" && req.session.user.role !== "admin")) {
                        return res.send("บทเรียนนี้สำหรับ Premium เท่านั้น")
                    }

                }

                res.render("learnjavaview", {
                    lessons: lessons,
                    lesson: currentLesson,
                    page: "learn",
                    user: req.session.user
                })
            }
        )
    })
})
app.get("/learnpythonview/:id", (req, res) => {

    pythonDB.all("SELECT * FROM lessons ORDER BY id ASC", [], (err, lessons) => {

        if (err) return res.send("Database error")

        pythonDB.get(
            "SELECT * FROM lessons WHERE id = ?",
            [req.params.id],
            (err, currentLesson) => {

                if (err || !currentLesson) {
                    return res.send("Lesson not found")
                }

                if (currentLesson.premium == 1) {

                    if (!req.session.user || 
                       (req.session.user.role !== "premium" && req.session.user.role !== "admin")) {
                        return res.send("บทเรียนนี้สำหรับ Premium เท่านั้น")
                    }

                }

                res.render("learnpythonview", {
                    lessons: lessons,
                    lesson: currentLesson,
                    page: "learn",
                    user: req.session.user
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
                id: row.id,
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
function requireAdmin(req, res, next) {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    if (req.session.user.role !== "admin") {
        return res.redirect("/learn");
    }

    next();
}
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
        ]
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
const javaDB = new sqlite3.Database('./addjava.db', (err)=>{
    if(err){
        console.log("Java DB error:", err.message);
    } else {
        console.log("Connected to Java lessons database");
    }
});
const cDB = new sqlite3.Database('./addc.db', (err)=>{
    if(err){
        console.log("C DB error:", err.message);
    } else {
        console.log("Connected to C lessons database");
    }
});
const pythonDB = new sqlite3.Database('./addpython.db', (err)=>{
    if(err){
        console.log("Python DB error:", err.message);
    } else {
        console.log("Connected to Python lessons database");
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

    const { title, content, quizzes, premium } = req.body

    lessonDB.run(
    `INSERT INTO lessons (title, content, premium) VALUES (?, ?, ?)`,
    [title, content, premium ? 1 : 0],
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
                    (lesson_id, question, image, options, correct_answer) 
                    VALUES (?, ?, ?, ?, ?)`,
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
    })
})

app.post("/add-css-lesson", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    cssDB.run(
    `INSERT INTO lessons (title, content, premium) VALUES (?, ?, ?)`,
    [title, content, premium ? 1 : 0],
    function(err) {

        if (err) {
            console.log(err.message)
            return res.status(500).json({ success:false })
        }

        const lessonId = this.lastID

        if (quizzes && quizzes.length > 0) {

            quizzes.forEach(q => {

                cssDB.run(
                    `INSERT INTO quizzes 
                    (lesson_id, question, image, options, correct_answer) 
                    VALUES (?, ?, ?, ?, ?)`,
                    [
                        lessonId,
                        q.question,
                        q.image || null,
                        JSON.stringify(q.options),
                        q.correct
                    ]
                )

            })

        }

        res.json({
            success: true,
            id: lessonId
        })
    })
})
app.post("/add-c-lesson", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    cDB.run(
    `INSERT INTO lessons (title, content, premium) VALUES (?, ?, ?)`,
    [title, content, premium ? 1 : 0],
    function(err) {

        if (err) {
            console.log(err.message)
            return res.status(500).json({ success:false })
        }

        const lessonId = this.lastID

        if (quizzes && quizzes.length > 0) {

            quizzes.forEach(q => {

                cDB.run(
                    `INSERT INTO quizzes 
                    (lesson_id, question, image, options, correct_answer) 
                    VALUES (?, ?, ?, ?, ?)`,
                    [
                        lessonId,
                        q.question,
                        q.image || null,
                        JSON.stringify(q.options),
                        q.correct
                    ]
                )

            })

        }

        res.json({
            success: true,
            id: lessonId
        })
    })
})
app.post("/add-java-lesson", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    javaDB.run(
    `INSERT INTO lessons (title, content, premium) VALUES (?, ?, ?)`,
    [title, content, premium ? 1 : 0],
    function(err) {

        if (err) {
            console.log(err.message)
            return res.status(500).json({ success:false })
        }

        const lessonId = this.lastID

        if (quizzes && quizzes.length > 0) {

            quizzes.forEach(q => {

                javaDB.run(
                    `INSERT INTO quizzes 
                    (lesson_id, question, image, options, correct_answer) 
                    VALUES (?, ?, ?, ?, ?)`,
                    [
                        lessonId,
                        q.question,
                        q.image || null,
                        JSON.stringify(q.options),
                        q.correct
                    ]
                )

            })

        }

        res.json({
            success: true,
            id: lessonId
        })
    })
})
app.post("/add-python-lesson", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    pythonDB.run(
    `INSERT INTO lessons (title, content, premium) VALUES (?, ?, ?)`,
    [title, content, premium ? 1 : 0],
    function(err) {

        if (err) {
            console.log(err.message)
            return res.status(500).json({ success:false })
        }

        const lessonId = this.lastID

        if (quizzes && quizzes.length > 0) {

            quizzes.forEach(q => {

                pythonDB.run(
                    `INSERT INTO quizzes 
                    (lesson_id, question, image, options, correct_answer) 
                    VALUES (?, ?, ?, ?, ?)`,
                    [
                        lessonId,
                        q.question,
                        q.image || null,
                        JSON.stringify(q.options),
                        q.correct
                    ]
                )

            })

        }

        res.json({
            success: true,
            id: lessonId
        })
    })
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
app.delete("/delete-css-lesson/:id", (req, res) => {

    const id = parseInt(req.params.id)

    cssDB.serialize(() => {

        cssDB.run(
            "DELETE FROM quizzes WHERE lesson_id = ?",[id],
            function(err){
                if(err){
                    console.log(err)
                    return res.json({success:false})
                }

                cssDB.run(
                    "DELETE FROM lessons WHERE id = ?",
                    [id],
                    function(err){

                        if(err){
                            console.log(err)
                            return res.json({success:false})
                        }

                        cssDB.run(
                            "UPDATE lessons SET id = id - 1 WHERE id > ?",[id]
                        )

                        cssDB.run(
                            "UPDATE quizzes SET lesson_id = lesson_id - 1 WHERE lesson_id > ?",[id]
                        )

                        cssDB.run("DELETE FROM sqlite_sequence WHERE name='lessons'")
                        cssDB.run("DELETE FROM sqlite_sequence WHERE name='quizzes'")

                        res.json({ success:true })
                    }
                )
            }
        )

    })
})
app.delete("/delete-c-lesson/:id", (req, res) => {

    const id = parseInt(req.params.id)

    cDB.serialize(() => {

        cDB.run(
            "DELETE FROM quizzes WHERE lesson_id = ?",[id],
            function(err){
                if(err){
                    console.log(err)
                    return res.json({success:false})
                }

                cDB.run(
                    "DELETE FROM lessons WHERE id = ?",
                    [id],
                    function(err){

                        if(err){
                            console.log(err)
                            return res.json({success:false})
                        }

                        cDB.run(
                            "UPDATE lessons SET id = id - 1 WHERE id > ?",[id]
                        )

                        cDB.run(
                            "UPDATE quizzes SET lesson_id = lesson_id - 1 WHERE lesson_id > ?",[id]
                        )

                        cDB.run("DELETE FROM sqlite_sequence WHERE name='lessons'")
                        cDB.run("DELETE FROM sqlite_sequence WHERE name='quizzes'")

                        res.json({ success:true })
                    }
                )
            }
        )

    })
})
app.delete("/delete-java-lesson/:id", (req, res) => {

    const id = parseInt(req.params.id)

    javaDB.serialize(() => {

        javaDB.run(
            "DELETE FROM quizzes WHERE lesson_id = ?",[id],
            function(err){
                if(err){
                    console.log(err)
                    return res.json({success:false})
                }

                javaDB.run(
                    "DELETE FROM lessons WHERE id = ?",
                    [id],
                    function(err){

                        if(err){
                            console.log(err)
                            return res.json({success:false})
                        }

                        javaDB.run(
                            "UPDATE lessons SET id = id - 1 WHERE id > ?",[id]
                        )

                        javaDB.run(
                            "UPDATE quizzes SET lesson_id = lesson_id - 1 WHERE lesson_id > ?",[id]
                        )

                        javaDB.run("DELETE FROM sqlite_sequence WHERE name='lessons'")
                        javaDB.run("DELETE FROM sqlite_sequence WHERE name='quizzes'")

                        res.json({ success:true })
                    }
                )
            }
        )

    })
})
app.delete("/delete-python-lesson/:id", (req, res) => {

    const id = parseInt(req.params.id)

    pythonDB.serialize(() => {

        pythonDB.run(
            "DELETE FROM quizzes WHERE lesson_id = ?",[id],
            function(err){
                if(err){
                    console.log(err)
                    return res.json({success:false})
                }

                pythonDB.run(
                    "DELETE FROM lessons WHERE id = ?",
                    [id],
                    function(err){

                        if(err){
                            console.log(err)
                            return res.json({success:false})
                        }

                        pythonDB.run(
                            "UPDATE lessons SET id = id - 1 WHERE id > ?",[id]
                        )

                        pythonDB.run(
                            "UPDATE quizzes SET lesson_id = lesson_id - 1 WHERE lesson_id > ?",[id]
                        )

                        pythonDB.run("DELETE FROM sqlite_sequence WHERE name='lessons'")
                        pythonDB.run("DELETE FROM sqlite_sequence WHERE name='quizzes'")

                        res.json({ success:true })
                    }
                )
            }
        )

    })
})
app.get("/lessons", (req, res) => {

    lessonDB.all("SELECT * FROM lessons ORDER BY id ASC", [], (err, rows) => {

        if (err) return res.json([])

        res.json(rows)
    })
})
app.get("/clessons",(req,res)=>{

    cDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err,rows)=>{
            res.json(rows)
        }
    )

})
app.get("/javalessons",(req,res)=>{

    javaDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err,rows)=>{
            res.json(rows)
        }
    )

})
app.get("/pythonlessons",(req,res)=>{

    pythonDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err,rows)=>{
            res.json(rows)
        }
    )

})
app.get("/csslessons",(req,res)=>{

    cssDB.all(
        "SELECT * FROM lessons ORDER BY id ASC",
        [],
        (err,rows)=>{
            res.json(rows)
        }
    )

})
app.get("/lesson/:id", (req, res) => {

    const id = req.params.id

    lessonDB.get(
        "SELECT * FROM lessons WHERE id = ?",
        [id],
        (err, row) => {

            if (err || !row) {
                return res.json({})
            }

            lessonDB.all(
                "SELECT * FROM quizzes WHERE lesson_id = ?",
                [id],
                (err, quizzes) => {

                    if (err) quizzes = []

                    res.json({
                        row: row,
                        quizzes: quizzes
                    })

                }
            )

        }
    )
})
app.get("/csslesson/:id", (req, res) => {

    const id = req.params.id

    cssDB.get(
        "SELECT * FROM lessons WHERE id = ?",
        [id],
        (err, row) => {

            if (err || !row) {
                return res.json({})
            }

            cssDB.all(
                "SELECT * FROM quizzes WHERE lesson_id = ?",
                [id],
                (err, quizzes) => {

                    if (err) quizzes = []

                    res.json({
                        row: row,
                        quizzes: quizzes
                    })

                }
            )

        }
    )
})
app.get("/clesson/:id", (req, res) => {

    const id = req.params.id

    cDB.get(
        "SELECT * FROM lessons WHERE id = ?",
        [id],
        (err, row) => {

            if (err || !row) {
                return res.json({})
            }

            cDB.all(
                "SELECT * FROM quizzes WHERE lesson_id = ?",
                [id],
                (err, quizzes) => {

                    if (err) quizzes = []

                    res.json({
                        row: row,
                        quizzes: quizzes
                    })

                }
            )

        }
    )
})
app.get("/javalesson/:id", (req, res) => {

    const id = req.params.id

    javaDB.get(
        "SELECT * FROM lessons WHERE id = ?",
        [id],
        (err, row) => {

            if (err || !row) {
                return res.json({})
            }

            javaDB.all(
                "SELECT * FROM quizzes WHERE lesson_id = ?",
                [id],
                (err, quizzes) => {

                    if (err) quizzes = []

                    res.json({
                        row: row,
                        quizzes: quizzes
                    })

                }
            )

        }
    )
})
app.get("/pythonlesson/:id", (req, res) => {

    const id = req.params.id

    pythonDB.get(
        "SELECT * FROM lessons WHERE id = ?",
        [id],
        (err, row) => {

            if (err || !row) {
                return res.json({})
            }

            pythonDB.all(
                "SELECT * FROM quizzes WHERE lesson_id = ?",
                [id],
                (err, quizzes) => {

                    if (err) quizzes = []

                    res.json({
                        row: row,
                        quizzes: quizzes
                    })

                }
            )

        }
    )
})
app.put("/update-lesson/:id", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    lessonDB.run(
        "UPDATE lessons SET title = ?, content = ?, premium = ? WHERE id = ?",
        [title, content, premium ? 1 : 0, req.params.id],
        function(err){

            if(err) return res.json({ success:false })

            if (quizzes && quizzes.length > 0) {

                quizzes.forEach(q => {

                    if (q.id) {

                        lessonDB.run(
                            `UPDATE quizzes 
                             SET question = ?, image = ?, options = ?, correct_answer = ? 
                             WHERE id = ?`,
                            [
                                q.question,
                                q.image || null,
                                JSON.stringify(q.options),
                                q.correct,
                                q.id
                            ]
                        )

                    } else {

                        lessonDB.run(
                            `INSERT INTO quizzes 
                             (lesson_id, question, image, options, correct_answer) 
                             VALUES (?, ?, ?, ?, ?)`,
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
app.put("/update-css-lesson/:id", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    cssDB.run(
        "UPDATE lessons SET title = ?, content = ?, premium = ? WHERE id = ?",
        [title, content, premium ? 1 : 0, req.params.id],
        function(err){

            if(err) return res.json({ success:false })

            if (quizzes && quizzes.length > 0) {

                quizzes.forEach(q => {

                    if (q.id) {

                        cssDB.run(
                            `UPDATE quizzes 
                             SET question = ?, image = ?, options = ?, correct_answer = ? 
                             WHERE id = ?`,
                            [
                                q.question,
                                q.image || null,
                                JSON.stringify(q.options),
                                q.correct,
                                q.id
                            ]
                        )

                    } else {

                        cssDB.run(
                            `INSERT INTO quizzes 
                             (lesson_id, question, image, options, correct_answer) 
                             VALUES (?, ?, ?, ?, ?)`,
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
app.put("/update-c-lesson/:id", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    cDB.run(
        "UPDATE lessons SET title = ?, content = ?, premium = ? WHERE id = ?",
        [title, content, premium ? 1 : 0, req.params.id],
        function(err){

            if(err) return res.json({ success:false })

            if (quizzes && quizzes.length > 0) {

                quizzes.forEach(q => {

                    if (q.id) {

                        cDB.run(
                            `UPDATE quizzes 
                             SET question = ?, image = ?, options = ?, correct_answer = ? 
                             WHERE id = ?`,
                            [
                                q.question,
                                q.image || null,
                                JSON.stringify(q.options),
                                q.correct,
                                q.id
                            ]
                        )

                    } else {

                        cDB.run(
                            `INSERT INTO quizzes 
                             (lesson_id, question, image, options, correct_answer) 
                             VALUES (?, ?, ?, ?, ?)`,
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
app.put("/update-java-lesson/:id", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    javaDB.run(
        "UPDATE lessons SET title = ?, content = ?, premium = ? WHERE id = ?",
        [title, content, premium ? 1 : 0, req.params.id],
        function(err){

            if(err) return res.json({ success:false })

            if (quizzes && quizzes.length > 0) {

                quizzes.forEach(q => {

                    if (q.id) {

                        javaDB.run(
                            `UPDATE quizzes 
                             SET question = ?, image = ?, options = ?, correct_answer = ? 
                             WHERE id = ?`,
                            [
                                q.question,
                                q.image || null,
                                JSON.stringify(q.options),
                                q.correct,
                                q.id
                            ]
                        )

                    } else {

                        javaDB.run(
                            `INSERT INTO quizzes 
                             (lesson_id, question, image, options, correct_answer) 
                             VALUES (?, ?, ?, ?, ?)`,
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
app.put("/update-python-lesson/:id", (req, res) => {

    const { title, content, quizzes, premium } = req.body

    pythonDB.run(
        "UPDATE lessons SET title = ?, content = ?, premium = ? WHERE id = ?",
        [title, content, premium ? 1 : 0, req.params.id],
        function(err){

            if(err) return res.json({ success:false })

            if (quizzes && quizzes.length > 0) {

                quizzes.forEach(q => {

                    if (q.id) {

                        pythonDB.run(
                            `UPDATE quizzes 
                             SET question = ?, image = ?, options = ?, correct_answer = ? 
                             WHERE id = ?`,
                            [
                                q.question,
                                q.image || null,
                                JSON.stringify(q.options),
                                q.correct,
                                q.id
                            ]
                        )

                    } else {

                        pythonDB.run(
                            `INSERT INTO quizzes 
                             (lesson_id, question, image, options, correct_answer) 
                             VALUES (?, ?, ?, ?, ?)`,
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
app.get('/startquizhtml/:lessonId', (req, res) => {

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
app.get('/startquizcss/:lessonId', (req, res) => {

    cssDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes) => {

            if (err) return res.send("Database error")

            res.render("startquizcss", {
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: 'startquizcss'
            })
        }
    )
})

app.get('/quizcss/:lessonId', (req,res)=>{

    cssDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes)=>{

            if(err || quizzes.length === 0){
                return res.send("ไม่พบคำถาม")
            }

            res.render("quizcss",{
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: "quizcss"
            })

        }
    )

})
app.get('/startquizc/:lessonId', (req, res) => {

    cDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes) => {

            if (err) return res.send("Database error")

            res.render("startquizc", {
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: 'startquizc'
            })
        }
    )
})

app.get('/quizc/:lessonId', (req,res)=>{

    cDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes)=>{

            if(err || quizzes.length === 0){
                return res.send("ไม่พบคำถาม")
            }

            res.render("quizc",{
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: "quizc"
            })

        }
    )

})
app.get('/startquizjava/:lessonId', (req, res) => {

    javaDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes) => {

            if (err) return res.send("Database error")

            res.render("startquizjava", {
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: 'startquizjava'
            })
        }
    )
})

app.get('/quizjava/:lessonId', (req,res)=>{

    javaDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes)=>{

            if(err || quizzes.length === 0){
                return res.send("ไม่พบคำถาม")
            }

            res.render("quizjava",{
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: "quizjava"
            })

        }
    )

})
app.get('/startquizpython/:lessonId', (req, res) => {

    pythonDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes) => {

            if (err) return res.send("Database error")

            res.render("startquizpython", {
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: 'startquizpython'
            })
        }
    )
})

app.get('/quizpython/:lessonId', (req,res)=>{

    pythonDB.all(
        "SELECT * FROM quizzes WHERE lesson_id = ?",
        [req.params.lessonId],
        (err, quizzes)=>{

            if(err || quizzes.length === 0){
                return res.send("ไม่พบคำถาม")
            }

            res.render("quizpython",{
                quizzes: quizzes,
                lessonId: req.params.lessonId,
                page: "quizpython"
            })

        }
    )

})
app.post("/add-html-level",(req,res)=>{

    if(!req.session.user){
        return res.sendStatus(401)
    }

    db.run(
        "UPDATE users SET html_level = html_level + 10 WHERE username = ?",
        [req.session.user.username],
        (err)=>{
            if(err){
                console.log(err)
                return res.sendStatus(500)
            }
            res.sendStatus(200)
        }
    )

})
app.post("/add-css-level",(req,res)=>{

    if(!req.session.user){
        return res.sendStatus(401)
    }

    db.run(
        "UPDATE users SET css_level = css_level + 10 WHERE username = ?",
        [req.session.user.username],
        (err)=>{
            if(err){
                console.log(err)
                return res.sendStatus(500)
            }
            res.sendStatus(200)
        }
    )

})
app.post("/add-c-level",(req,res)=>{

    if(!req.session.user){
        return res.sendStatus(401)
    }

    db.run(
        "UPDATE users SET c_level = c_level + 10 WHERE username = ?",
        [req.session.user.username],
        (err)=>{
            if(err){
                console.log(err)
                return res.sendStatus(500)
            }
            res.sendStatus(200)
        }
    )

})
app.post("/add-java-level",(req,res)=>{

    if(!req.session.user){
        return res.sendStatus(401)
    }

    db.run(
        "UPDATE users SET java_level = java_level + 10 WHERE username = ?",
        [req.session.user.username],
        (err)=>{
            if(err){
                console.log(err)
                return res.sendStatus(500)
            }
            res.sendStatus(200)
        }
    )

})
app.post("/add-python-level",(req,res)=>{

    if(!req.session.user){
        return res.sendStatus(401)
    }

    db.run(
        "UPDATE users SET python_level = python_level + 10 WHERE username = ?",
        [req.session.user.username],
        (err)=>{
            if(err){
                console.log(err)
                return res.sendStatus(500)
            }
            res.sendStatus(200)
        }
    )

})
// หน้า Dashboard สำหรับ Admin
app.get('/adddash', (req, res) => {
    // เช็คสิทธิ์ Admin (ถ้ามี)
    // if (!req.session.user || req.session.user.role !== 'admin') return res.redirect('/');

    const sql = `SELECT * FROM users`;
    db.all(sql, [], (err, rows) => {
        if (err) return res.send("Database Error");

        const usersWithStats = rows.map(user => {
            // ดึงค่า level จาก DB (ถ้าไม่มีให้เป็น 0)
            const html = user.html_level || 0;
            const css = user.css_level || 0;
            const js = user.java_level || 0; // ตามชื่อ field ใน DB ของคุณ
            const c = user.c_level || 0;
            const python = user.python_level || 0;

            const totalScore = html + css + js + c + python;
            const totalPercent = (totalScore / 500) * 100;

            return {
                ...user,
                totalScore: totalScore,
                totalPercent: totalPercent.toFixed(1)
            };
        });

        res.render('adddash', { 
            users: usersWithStats, 
            page: 'admin' 
        });
    });
});
app.post("/complete-lesson", (req,res)=>{

    if(!req.session.user){
        return res.sendStatus(401)
    }

    const {course, lessonId} = req.body

    db.run(
        `INSERT INTO lesson_complete (username, course, lesson_id)
         VALUES (?,?,?)`,
        [req.session.user.username, course, lessonId],
        (err)=>{
            if(err){
                console.log(err)
                return res.sendStatus(500)
            }
            res.sendStatus(200)
        }
    )
})
app.get("/completed/:course",(req,res)=>{

    if(!req.session.user){
        return res.json([])
    }

    db.all(
        `SELECT lesson_id FROM lesson_complete 
         WHERE username=? AND course=?`,
        [req.session.user.username, req.params.course],
        (err,rows)=>{

            if(err) return res.json([])

            res.json(rows.map(r=>r.lesson_id))
        }
    )
})
app.get("/lesson-progress/:course",(req,res)=>{

    if(!req.session.user) return res.json({completed:[]})

    const userId = req.session.user.id
    const course = req.params.course

    const completed = lessonProgress[userId]?.[course] || []

    res.json({completed})

})
/* =========================
   START SERVER
========================= */
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
