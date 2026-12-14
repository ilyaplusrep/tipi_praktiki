@echo off
chcp 65001 >nul
echo ^> curl -i "http://localhost:5505/api/tasks?completed=true"
curl.exe -s -i "http://localhost:5505/api/tasks?completed=true"
echo.
