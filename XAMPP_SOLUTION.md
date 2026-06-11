# 🚀 EASIEST SOLUTION: XAMPP Installation

## Why XAMPP?
- ✅ **Includes MySQL** (no separate installation needed)
- ✅ **Includes Apache** (web server)
- ✅ **Includes PHP** (bonus)
- ✅ **Easy installation** (no admin rights issues)
- ✅ **One-click start/stop**

## 📥 Download XAMPP:
**Official Link:** https://www.apachefriends.org/download.html
- **Choose:** XAMPP for Windows
- **Version:** Latest (PHP 8.2+)
- **File Size:** ~150MB

## 🔧 Installation Steps:
1. **Download** XAMPP installer
2. **Run** the installer (no admin required)
3. **Choose** installation directory (default is fine)
4. **Select** MySQL, Apache, PHP (all checked by default)
5. **Complete** installation

## 🚀 Starting MySQL:
1. **Open** XAMPP Control Panel
2. **Click** "Start" next to MySQL
3. **Click** "Start" next to Apache (for web server)
4. **MySQL is now running!**

## 🔧 Configure Your Project:
After XAMPP installation, update your `.env` file:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=          # Leave empty (XAMPP default)
DB_NAME=exam_system
PORT=5000
```

## 📊 Database Setup:
1. **Open** http://localhost/phpmyadmin in browser
2. **Create** new database: `exam_system`
3. **Import** your `database_schema.sql` file
4. **Done!**

## 🎯 Start Your Application:
```bash
# Terminal 1 - Backend
npm start

# Terminal 2 - Frontend  
cd frontend
python -m http.server 3000
```

## 🌐 Access:
- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:5000
- **Database:** http://localhost/phpmyadmin

---
**XAMPP is the easiest way to get MySQL running! 🚀**
