@echo off
title Khánh Linh Bot - Remote CMD Console
color 0b
echo Dang kiem tra Node.js...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [Loi] Vui long cai dat Node.js truoc khi chay tool nay!
    pause
    exit
)
echo Dang khoi chay Remote CMD...
node remote.js
pause
