# Online Examination System

A comprehensive online examination system built with Node.js, Express, HTML/CSS/JavaScript, and MySQL, demonstrating advanced DBMS concepts including normalization, referential integrity, transactions, and complex queries.

## 🚀 Features

### Core Functionality
- **User Management**: Students, Teachers, and Administrators
- **Exam Creation**: Multiple question types (MCQ, True/False, Descriptive)
- **Real-time Exam Taking**: Live timer, question navigation, auto-submit
- **Results & Analytics**: Detailed performance reports and statistics
- **Question Bank**: Organized question management by subject and difficulty

### DBMS Concepts Implemented
- **Normalization**: 3NF database design with proper table decomposition
- **Referential Integrity**: Foreign key constraints with CASCADE/SET NULL
- **Transactions**: ACID properties for exam submission and result processing
- **Complex Queries**: JOINs, subqueries, aggregations, and stored procedures
- **Constraints**: NOT NULL, UNIQUE, CHECK, DEFAULT constraints
- **Triggers**: Automatic calculation of marks and timestamps
- **Views**: Pre-defined queries for common operations
- **Indexes**: Performance optimization for frequently queried columns

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MySQL** database with advanced features
- **JWT** authentication and authorization
- **Socket.IO** for real-time features
- **bcryptjs** for password hashing
- **Express-validator** for input validation

### Frontend
- **HTML5** with semantic markup
- **CSS3** with modern features (Grid, Flexbox, Animations)
- **Vanilla JavaScript** (ES6+) for interactivity
- **Fetch API** for HTTP requests
- **Font Awesome** for icons
- **Responsive Design** for all devices

## 📊 Database Schema

### Tables Structure
```
departments (dept_id, dept_name, dept_code)
users (user_id, username, email, password_hash, user_type, dept_id)
courses (course_id, course_code, course_name, teacher_id, dept_id)
enrollments (enrollment_id, student_id, course_id)
subjects (subject_id, subject_name, course_id)
exams (exam_id, exam_title, subject_id, total_marks, duration)
questions (question_id, question_text, question_type, subject_id)
exam_questions (exam_question_id, exam_id, question_id)
exam_attempts (attempt_id, exam_id, student_id, start_time, end_time)
student_answers (answer_id, attempt_id, question_id, student_answer)
```

### Key DBMS Features
- **Primary Keys**: Auto-incrementing IDs for all tables
- **Foreign Keys**: Proper relationships with CASCADE/SET NULL
- **Constraints**: Data validation and business rules
- **Triggers**: Automatic calculations and timestamps
- **Stored Procedures**: Complex business logic
- **Views**: Optimized queries for common operations

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Backend Setup
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create MySQL database:
   ```sql
   CREATE DATABASE exam_system;
   ```
4. Import database schema:
   ```bash
   mysql -u root -p exam_system < database_schema.sql
   ```
5. Configure environment variables:
   ```bash
   cp env.example .env
   # Edit .env with your database credentials
   ```
6. Start the server:
   ```bash
   npm start
   ```

### Frontend Setup
1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```
2. Serve the static files using any HTTP server:
   ```bash
   # Using Python (if installed)
   python -m http.server 3000
   
   # Or using Node.js http-server
   npx http-server -p 3000
   
   # Or using PHP
   php -S localhost:3000
   ```
3. Open your browser and navigate to `http://localhost:3000`

## 🔐 Demo Credentials

### Student Account
- **Username**: student1
- **Password**: password123

### Teacher Account
- **Username**: teacher1
- **Password**: password123

### Admin Account
- **Username**: admin
- **Password**: password123

## 📱 User Roles & Permissions

### Student
- View available exams
- Take exams with real-time timer
- View results and performance
- Update profile

### Teacher
- Create and manage exams
- Add questions to question bank
- View student results
- Access analytics dashboard

### Admin
- Full system access
- User management
- System analytics
- Database administration

## 🎯 Key Features Demonstration

### 1. Database Normalization
The database follows 3NF with proper table decomposition:
- User information separated from authentication
- Course-subject hierarchy properly normalized
- Exam-question relationship through junction table

### 2. Referential Integrity
```sql
-- Example of foreign key with CASCADE
FOREIGN KEY (course_id) REFERENCES courses(course_id) 
    ON DELETE CASCADE ON UPDATE CASCADE
```

### 3. Transactions
```sql
-- Exam submission with transaction
START TRANSACTION;
INSERT INTO exam_attempts (...);
INSERT INTO student_answers (...);
UPDATE exam_attempts SET status = 'submitted';
COMMIT;
```

### 4. Complex Queries
```sql
-- Student performance analytics
SELECT 
    u.first_name,
    u.last_name,
    AVG(ea.percentage) as avg_performance,
    COUNT(ea.attempt_id) as total_exams
FROM users u
JOIN exam_attempts ea ON u.user_id = ea.student_id
WHERE u.user_type = 'student'
GROUP BY u.user_id;
```

### 5. Triggers
```sql
-- Automatic mark calculation
CREATE TRIGGER calculate_answer_marks
BEFORE INSERT ON student_answers
FOR EACH ROW
BEGIN
    IF NEW.student_answer = correct_ans THEN
        SET NEW.marks_obtained = question_marks;
    END IF;
END;
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Exams
- `GET /api/exams` - Get all exams
- `POST /api/exams` - Create new exam
- `POST /api/exams/:id/start` - Start exam
- `POST /api/exam-attempts/:id/submit` - Submit exam

### Questions
- `GET /api/questions/:subjectId` - Get questions by subject
- `POST /api/questions` - Create new question

### Results
- `GET /api/results` - Get exam results
- `GET /api/analytics/student-performance` - Performance analytics

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern UI**: Clean, intuitive interface with CSS animations
- **Real-time Updates**: Live notifications and status updates
- **Accessibility**: Keyboard navigation and semantic HTML
- **Progressive Enhancement**: Works without JavaScript for basic functionality
- **Cross-browser Compatibility**: Modern CSS with fallbacks

## 📈 Performance Optimizations

- **Database Indexes**: Optimized queries for better performance
- **Connection Pooling**: Efficient database connections
- **Caching**: Redis integration for session management
- **Static File Serving**: Efficient HTML/CSS/JS delivery
- **Minification**: Optimized CSS and JavaScript

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries
- **Rate Limiting**: API request throttling
- **CORS Configuration**: Cross-origin request security

## 🧪 Testing

### Backend Testing
```bash
npm test
```

### Frontend Testing
The frontend uses vanilla JavaScript and can be tested using:
- Browser Developer Tools
- Manual testing across different browsers
- Accessibility testing tools
- Performance testing with Lighthouse

## 📝 Project Structure

```
online-examination-system/
├── database_schema.sql      # Complete database schema
├── server.js               # Main server file
├── package.json            # Backend dependencies
├── env.example             # Environment variables template
├── frontend/               # HTML/CSS/JavaScript frontend
│   ├── css/
│   │   └── style.css       # Main stylesheet
│   ├── js/
│   │   ├── auth.js         # Authentication scripts
│   │   ├── dashboard.js     # Dashboard functionality
│   │   ├── exams.js        # Exam management
│   │   ├── exam-room.js    # Exam taking interface
│   │   └── utils.js        # Utility functions
│   ├── login.html          # Login page
│   ├── register.html       # Registration page
│   ├── dashboard.html      # Dashboard page
│   ├── exams.html          # Exams listing page
│   └── exam-room.html      # Exam taking page
└── README.md               # This file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Express.js community for the excellent framework
- Web standards community for HTML/CSS/JavaScript
- MySQL documentation for database features
- Font Awesome for the icon library
- All open-source contributors

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact: [your-email@example.com]

---

**Note**: This project demonstrates advanced DBMS concepts and is suitable for academic purposes, portfolio projects, and learning database design principles. The frontend uses vanilla HTML/CSS/JavaScript for maximum compatibility and educational value.
