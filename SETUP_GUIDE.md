# 🚀 Complete Setup Guide for Online Examination System

## ✅ **Current Status:**
- ✅ Node.js v24.2.0 - Installed
- ✅ npm v11.3.0 - Installed  
- ✅ Python 3.13.3 - Installed
- ✅ Project dependencies - Installed
- ✅ Environment file - Created
- ❌ MySQL - **NEEDS TO BE INSTALLED**

## 📥 **Required Downloads:**

### 1. **MySQL Community Server** (REQUIRED)
- **Download:** https://dev.mysql.com/downloads/mysql/
- **File:** mysql-installer-community-8.0.x.x.msi
- **Installation:**
  - Run as Administrator
  - Choose "Developer Default"
  - Set root password (remember this!)
  - Complete installation

### 2. **Visual Studio Code** (Recommended)
- **Download:** https://code.visualstudio.com/download
- **File:** VSCodeUserSetup-x64-x.x.x.exe

### 3. **Git** (Optional)
- **Download:** https://git-scm.com/download/win
- **File:** Git-x.x.x-64-bit.exe

## 🔧 **Setup Steps:**

### **Step 1: Install MySQL**
1. Download MySQL from the link above
2. Run the installer as Administrator
3. Choose "Developer Default" setup type
4. Set a root password (you'll need this)
5. Complete the installation

### **Step 2: Configure Database**
After MySQL installation, run:
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE exam_system;"

# Import schema
mysql -u root -p exam_system < database_schema.sql
```

### **Step 3: Update Environment Variables**
Edit the `.env` file and update:
```
DB_PASSWORD=your_actual_mysql_password
JWT_SECRET=your-unique-secret-key-here
```

### **Step 4: Start the Application**

**Terminal 1 (Backend):**
```bash
npm start
```

**Terminal 2 (Frontend):**
```bash
cd frontend
python -m http.server 3000
```

### **Step 5: Access the Application**
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

## 🔐 **Demo Credentials:**
- **Student:** username: `student1`, password: `password123`
- **Teacher:** username: `teacher1`, password: `password123`  
- **Admin:** username: `admin`, password: `password123`

## 🛠️ **Quick Commands:**

### Start Backend Server:
```bash
npm start
```

### Start Frontend Server:
```bash
cd frontend
python -m http.server 3000
```

### Install Dependencies:
```bash
npm install
```

### Database Setup (after MySQL installation):
```bash
mysql -u root -p -e "CREATE DATABASE exam_system;"
mysql -u root -p exam_system < database_schema.sql
```

## 📁 **Project Structure:**
```
pbl 5sem/
├── database_schema.sql    # Database schema
├── server.js              # Backend server
├── package.json           # Dependencies
├── .env                   # Environment variables
├── frontend/              # Frontend files
│   ├── index.html
│   ├── login.html
│   ├── dashboard.html
│   ├── exams.html
│   ├── exam-room.html
│   ├── css/
│   └── js/
└── README.md
```

## 🎯 **Next Steps:**
1. Install MySQL
2. Run database setup commands
3. Update `.env` file with your MySQL password
4. Start both servers
5. Open http://localhost:3000 in your browser

## 🆘 **Troubleshooting:**
- **MySQL connection error:** Check if MySQL is running and password is correct
- **Port already in use:** Change PORT in `.env` file
- **Module not found:** Run `npm install` again
- **Database error:** Make sure MySQL is installed and schema is imported

---
**Your project is almost ready! Just install MySQL and you're good to go! 🚀**
