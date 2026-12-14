@echo off
chcp 65001 >nul
echo ^> POST /api/tasks  {"title":"   ","priority":"high","categoryId":2}
curl.exe -s -i -X POST http://localhost:5505/api/tasks -H "Content-Type: application/json" -d "{\"title\":\"   \",\"priority\":\"high\",\"categoryId\":2}"
echo.
echo.
echo ^> POST /api/tasks  {"priority":"high","categoryId":2}   (title отсутствует)
curl.exe -s -w "\nHTTP %%{http_code}\n" -X POST http://localhost:5505/api/tasks -H "Content-Type: application/json" -d "{\"priority\":\"high\",\"categoryId\":2}"
echo.
echo ^> GET /api/health  (сервер работает дальше)
curl.exe -s http://localhost:5505/api/health
echo.
