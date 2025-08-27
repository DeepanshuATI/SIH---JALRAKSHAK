@echo off
echo ========================================
echo    JALRAKSHAK JSON Server Startup
echo ========================================
echo.
echo Starting JSON Server...
echo.
echo Database: db.json
echo Port: 5000
echo URL: http://localhost:5000
echo.
echo Available endpoints:
echo - Users: http://localhost:5000/api/users
echo - Regions: http://localhost:5000/api/regions
echo - Water Usage: http://localhost:5000/api/waterUsage
echo - Complaints: http://localhost:5000/api/complaints
echo - Admin: http://localhost:5000/api/admin
echo.
echo Press Ctrl+C to stop the server
echo.
json-server --watch db.json --port 5000
pause
