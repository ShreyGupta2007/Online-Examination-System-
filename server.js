const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Database connection
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'exam_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const [users] = await pool.execute(
      'SELECT user_id, username, email, user_type, first_name, last_name FROM users WHERE user_id = ? AND is_active = TRUE',
      [decoded.userId]
    );
    
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    
    req.user = users[0];
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.user_type)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};

// Validation middleware
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Routes

// Authentication Routes
app.post('/api/auth/register', [
  body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').notEmpty().withMessage('First name required'),
  body('lastName').notEmpty().withMessage('Last name required'),
  body('userType').isIn(['student', 'teacher']).withMessage('Invalid user type'),
  validateRequest
], async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, userType, deptId } = req.body;
    
    // Check if user already exists
    const [existingUsers] = await pool.execute(
      'SELECT user_id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );
    
    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Insert user
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password_hash, first_name, last_name, user_type, dept_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [username, email, hashedPassword, firstName, lastName, userType, deptId || null]
    );
    
    res.status(201).json({ 
      message: 'User registered successfully',
      userId: result.insertId 
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/login', [
  body('username').notEmpty().withMessage('Username required'),
  body('password').notEmpty().withMessage('Password required'),
  validateRequest
], async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Find user
    const [users] = await pool.execute(
      'SELECT user_id, username, email, password_hash, user_type, first_name, last_name, is_active FROM users WHERE username = ?',
      [username]
    );
    
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = users[0];
    
    if (!user.is_active) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.user_id, userType: user.user_type },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        userId: user.user_id,
        username: user.username,
        email: user.email,
        userType: user.user_type,
        firstName: user.first_name,
        lastName: user.last_name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User Routes
app.get('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(`
      SELECT u.*, d.dept_name 
      FROM users u 
      LEFT JOIN departments d ON u.dept_id = d.dept_id 
      WHERE u.user_id = ?
    `, [req.user.user_id]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = users[0];
    delete user.password_hash;
    
    res.json({ user });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Department Routes
app.get('/api/departments', async (req, res) => {
  try {
    const [departments] = await pool.execute(
      'SELECT * FROM departments ORDER BY dept_name'
    );
    res.json({ departments });
  } catch (error) {
    console.error('Departments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Course Routes
app.get('/api/courses', authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT c.*, d.dept_name, u.first_name, u.last_name 
      FROM courses c 
      JOIN departments d ON c.dept_id = d.dept_id 
      JOIN users u ON c.teacher_id = u.user_id 
      WHERE c.is_active = TRUE
    `;
    
    if (req.user.user_type === 'student') {
      query += ` AND c.course_id IN (
        SELECT course_id FROM enrollments WHERE student_id = ?
      )`;
    }
    
    query += ' ORDER BY c.course_name';
    
    const [courses] = await pool.execute(query, 
      req.user.user_type === 'student' ? [req.user.user_id] : []
    );
    
    res.json({ courses });
  } catch (error) {
    console.error('Courses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Subject Routes
app.get('/api/subjects/:courseId', authenticateToken, async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const [subjects] = await pool.execute(`
      SELECT s.*, c.course_name 
      FROM subjects s 
      JOIN courses c ON s.course_id = c.course_id 
      WHERE s.course_id = ?
    `, [courseId]);
    
    res.json({ subjects });
  } catch (error) {
    console.error('Subjects error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Exam Routes
app.get('/api/exams', authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT e.*, s.subject_name, s.subject_code, c.course_name,
             u.first_name, u.last_name
      FROM exams e 
      JOIN subjects s ON e.subject_id = s.subject_id 
      JOIN courses c ON s.course_id = c.course_id 
      JOIN users u ON e.created_by = u.user_id 
      WHERE e.is_active = TRUE
    `;
    
    if (req.user.user_type === 'student') {
      query += ` AND c.course_id IN (
        SELECT course_id FROM enrollments WHERE student_id = ?
      )`;
    }
    
    query += ' ORDER BY e.start_time DESC';
    
    const [exams] = await pool.execute(query, 
      req.user.user_type === 'student' ? [req.user.user_id] : []
    );
    
    res.json({ exams });
  } catch (error) {
    console.error('Exams error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/exams', authenticateToken, authorize('teacher', 'admin'), [
  body('examTitle').notEmpty().withMessage('Exam title required'),
  body('subjectId').isInt().withMessage('Valid subject ID required'),
  body('totalMarks').isInt({ min: 1 }).withMessage('Total marks must be positive'),
  body('durationMinutes').isInt({ min: 1 }).withMessage('Duration must be positive'),
  body('startTime').isISO8601().withMessage('Valid start time required'),
  body('endTime').isISO8601().withMessage('Valid end time required'),
  validateRequest
], async (req, res) => {
  try {
    const {
      examTitle,
      examDescription,
      subjectId,
      examType,
      totalMarks,
      durationMinutes,
      startTime,
      endTime
    } = req.body;
    
    const [result] = await pool.execute(`
      INSERT INTO exams (exam_title, exam_description, subject_id, exam_type, 
                        total_marks, duration_minutes, start_time, end_time, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [examTitle, examDescription, subjectId, examType || 'quiz', 
        totalMarks, durationMinutes, startTime, endTime, req.user.user_id]);
    
    res.status(201).json({ 
      message: 'Exam created successfully',
      examId: result.insertId 
    });
  } catch (error) {
    console.error('Create exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Question Routes
app.get('/api/questions/:subjectId', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { subjectId } = req.params;
    
    const [questions] = await pool.execute(`
      SELECT q.*, u.first_name, u.last_name 
      FROM questions q 
      JOIN users u ON q.created_by = u.user_id 
      WHERE q.subject_id = ?
      ORDER BY q.created_at DESC
    `, [subjectId]);
    
    res.json({ questions });
  } catch (error) {
    console.error('Questions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/questions', authenticateToken, authorize('teacher', 'admin'), [
  body('questionText').notEmpty().withMessage('Question text required'),
  body('questionType').isIn(['multiple_choice', 'true_false', 'descriptive']).withMessage('Invalid question type'),
  body('subjectId').isInt().withMessage('Valid subject ID required'),
  body('marks').isInt({ min: 1 }).withMessage('Marks must be positive'),
  validateRequest
], async (req, res) => {
  try {
    const {
      questionText,
      questionType,
      subjectId,
      difficultyLevel,
      marks,
      optionA,
      optionB,
      optionC,
      optionD,
      correctAnswer,
      explanation
    } = req.body;
    
    const [result] = await pool.execute(`
      INSERT INTO questions (question_text, question_type, subject_id, difficulty_level, 
                            marks, option_a, option_b, option_c, option_d, correct_answer, 
                            explanation, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [questionText, questionType, subjectId, difficultyLevel || 'medium', 
        marks, optionA, optionB, optionC, optionD, correctAnswer, explanation, req.user.user_id]);
    
    res.status(201).json({ 
      message: 'Question created successfully',
      questionId: result.insertId 
    });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Exam Attempt Routes
app.post('/api/exams/:examId/start', authenticateToken, authorize('student'), async (req, res) => {
  try {
    const { examId } = req.params;
    
    // Check if exam exists and is active
    const [exams] = await pool.execute(`
      SELECT e.*, s.subject_name 
      FROM exams e 
      JOIN subjects s ON e.subject_id = s.subject_id 
      WHERE e.exam_id = ? AND e.is_active = TRUE
    `, [examId]);
    
    if (exams.length === 0) {
      return res.status(404).json({ error: 'Exam not found' });
    }
    
    const exam = exams[0];
    
    // Check if exam is currently available
    const now = new Date();
    const startTime = new Date(exam.start_time);
    const endTime = new Date(exam.end_time);
    
    if (now < startTime) {
      return res.status(400).json({ error: 'Exam has not started yet' });
    }
    
    if (now > endTime) {
      return res.status(400).json({ error: 'Exam has ended' });
    }
    
    // Check if student already attempted
    const [existingAttempts] = await pool.execute(
      'SELECT attempt_id FROM exam_attempts WHERE exam_id = ? AND student_id = ?',
      [examId, req.user.user_id]
    );
    
    if (existingAttempts.length > 0) {
      return res.status(400).json({ error: 'You have already attempted this exam' });
    }
    
    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // Create exam attempt
      const [attemptResult] = await connection.execute(`
        INSERT INTO exam_attempts (exam_id, student_id, start_time, ip_address)
        VALUES (?, ?, NOW(), ?)
      `, [examId, req.user.user_id, req.ip]);
      
      const attemptId = attemptResult.insertId;
      
      // Get exam questions
      const [questions] = await connection.execute(`
        SELECT q.*, eq.question_order, eq.marks as exam_marks
        FROM exam_questions eq
        JOIN questions q ON eq.question_id = q.question_id
        WHERE eq.exam_id = ?
        ORDER BY eq.question_order
      `, [examId]);
      
      await connection.commit();
      
      res.json({
        message: 'Exam started successfully',
        attemptId,
        exam: {
          examId: exam.exam_id,
          title: exam.exam_title,
          duration: exam.duration_minutes,
          totalMarks: exam.total_marks,
          endTime: exam.end_time
        },
        questions
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Start exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/exam-attempts/:attemptId/submit', authenticateToken, authorize('student'), [
  body('answers').isArray().withMessage('Answers must be an array'),
  validateRequest
], async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { answers } = req.body;
    
    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // Verify attempt belongs to user
      const [attempts] = await connection.execute(
        'SELECT * FROM exam_attempts WHERE attempt_id = ? AND student_id = ?',
        [attemptId, req.user.user_id]
      );
      
      if (attempts.length === 0) {
        await connection.rollback();
        return res.status(404).json({ error: 'Exam attempt not found' });
      }
      
      const attempt = attempts[0];
      
      if (attempt.status !== 'in_progress') {
        await connection.rollback();
        return res.status(400).json({ error: 'Exam attempt is not in progress' });
      }
      
      // Insert student answers
      for (const answer of answers) {
        await connection.execute(`
          INSERT INTO student_answers (attempt_id, question_id, student_answer, answered_at)
          VALUES (?, ?, ?, NOW())
          ON DUPLICATE KEY UPDATE 
          student_answer = VALUES(student_answer),
          answered_at = VALUES(answered_at)
        `, [attemptId, answer.questionId, answer.answer]);
      }
      
      // Update attempt status
      await connection.execute(`
        UPDATE exam_attempts 
        SET status = 'submitted', submitted_at = NOW(), end_time = NOW()
        WHERE attempt_id = ?
      `, [attemptId]);
      
      // Calculate results using stored procedure
      await connection.execute('CALL CalculateExamResults(?)', [attempt.exam_id]);
      
      await connection.commit();
      
      res.json({ message: 'Exam submitted successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Submit exam error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Results Routes
app.get('/api/results', authenticateToken, async (req, res) => {
  try {
    let query = `
      SELECT ea.*, e.exam_title, e.exam_type, s.subject_name, c.course_name
      FROM exam_attempts ea
      JOIN exams e ON ea.exam_id = e.exam_id
      JOIN subjects s ON e.subject_id = s.subject_id
      JOIN courses c ON s.course_id = c.course_id
      WHERE ea.status = 'submitted'
    `;
    
    if (req.user.user_type === 'student') {
      query += ' AND ea.student_id = ?';
    }
    
    query += ' ORDER BY ea.submitted_at DESC';
    
    const [results] = await pool.execute(query, 
      req.user.user_type === 'student' ? [req.user.user_id] : []
    );
    
    res.json({ results });
  } catch (error) {
    console.error('Results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Analytics Routes
app.get('/api/analytics/student-performance', authenticateToken, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const [analytics] = await pool.execute(`
      SELECT 
        u.user_id,
        u.first_name,
        u.last_name,
        COUNT(ea.attempt_id) as total_exams,
        AVG(ea.percentage) as avg_percentage,
        MAX(ea.percentage) as best_percentage,
        MIN(ea.percentage) as worst_percentage
      FROM users u
      JOIN exam_attempts ea ON u.user_id = ea.student_id
      WHERE u.user_type = 'student' AND ea.status = 'submitted'
      GROUP BY u.user_id, u.first_name, u.last_name
      ORDER BY avg_percentage DESC
    `);
    
    res.json({ analytics });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Socket.IO for real-time features
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join-exam', (examId) => {
    socket.join(`exam-${examId}`);
    console.log(`User ${socket.id} joined exam ${examId}`);
  });
  
  socket.on('leave-exam', (examId) => {
    socket.leave(`exam-${examId}`);
    console.log(`User ${socket.id} left exam ${examId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
