const express = require('express');
const path = require('path');

const app = express();
const port = 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.render('login', {page: 'login'});
});

app.get('/login', (req, res) => {
    res.render('login', {page: 'login'});
});

app.get('/register', (req, res) => {
    res.render('register', {page: 'register'});
});

app.get('/learn', (req, res) => {
    res.render('learn', {page: 'learn'});
});

app.get('/learnadmin', (req, res) => {
    res.render('learnadmin', {page: 'learnadmin'});
});


app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});