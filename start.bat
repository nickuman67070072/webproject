@echo off
echo Starting server...

start cmd /k npx -y nodemon app.js

start http://localhost:3000