@echo off
echo ========================================
echo   Online Examination System Setup
echo ========================================
echo.
echo This script will help you set up the MySQL database
echo.
echo Please make sure MySQL is installed and running
echo.
pause

echo.
echo Creating database...
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS exam_system;"

echo.
echo Importing database schema...
mysql -u root -p exam_system < database_schema.sql

echo.
echo Database setup complete!
echo.
echo You can now start the application with:
echo   npm start
echo.
pause
