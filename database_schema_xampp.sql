-- Online Examination System Database Schema (XAMPP/MySQL-friendly)
-- This version removes CHECK constraints and DROP ... CASCADE for compatibility

-- Drop existing tables if they exist (order matters due to FKs)
DROP TABLE IF EXISTS student_answers;
DROP TABLE IF EXISTS exam_attempts;
DROP TABLE IF EXISTS exam_questions;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS exams;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS departments;

-- Create Departments table
CREATE TABLE departments (
    dept_id INT PRIMARY KEY AUTO_INCREMENT,
    dept_name VARCHAR(100) NOT NULL UNIQUE,
    dept_code VARCHAR(10) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Users table (Students, Teachers, Admins)
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    user_type ENUM('student', 'teacher', 'admin') NOT NULL DEFAULT 'student',
    dept_id INT,
    phone VARCHAR(15),
    date_of_birth DATE,
    address TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);

-- Create Courses table
CREATE TABLE courses (
    course_id INT PRIMARY KEY AUTO_INCREMENT,
    course_code VARCHAR(20) NOT NULL UNIQUE,
    course_name VARCHAR(100) NOT NULL,
    description TEXT,
    credits INT NOT NULL DEFAULT 3,
    dept_id INT NOT NULL,
    teacher_id INT NOT NULL,
    semester ENUM('1', '2', '3', '4', '5', '6', '7', '8') NOT NULL,
    academic_year VARCHAR(9) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Enrollments table (Many-to-Many relationship)
CREATE TABLE enrollments (
    enrollment_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'completed', 'dropped') DEFAULT 'active',
    final_grade DECIMAL(5,2),
    FOREIGN KEY (student_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(course_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_student_course (student_id, course_id)
);

-- Create Subjects table
CREATE TABLE subjects (
    subject_id INT PRIMARY KEY AUTO_INCREMENT,
    subject_name VARCHAR(100) NOT NULL,
    subject_code VARCHAR(20) NOT NULL UNIQUE,
    course_id INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(course_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Exams table
CREATE TABLE exams (
    exam_id INT PRIMARY KEY AUTO_INCREMENT,
    exam_title VARCHAR(200) NOT NULL,
    exam_description TEXT,
    subject_id INT NOT NULL,
    exam_type ENUM('quiz', 'midterm', 'final', 'assignment') NOT NULL DEFAULT 'quiz',
    total_marks INT NOT NULL DEFAULT 100,
    duration_minutes INT NOT NULL DEFAULT 60,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Questions table
CREATE TABLE questions (
    question_id INT PRIMARY KEY AUTO_INCREMENT,
    question_text TEXT NOT NULL,
    question_type ENUM('multiple_choice', 'true_false', 'descriptive') NOT NULL,
    subject_id INT NOT NULL,
    difficulty_level ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    marks INT NOT NULL DEFAULT 1,
    option_a TEXT,
    option_b TEXT,
    option_c TEXT,
    option_d TEXT,
    correct_answer VARCHAR(10),
    explanation TEXT,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Exam_Questions table (Many-to-Many relationship)
CREATE TABLE exam_questions (
    exam_question_id INT PRIMARY KEY AUTO_INCREMENT,
    exam_id INT NOT NULL,
    question_id INT NOT NULL,
    question_order INT NOT NULL DEFAULT 1,
    marks INT NOT NULL DEFAULT 1,
    FOREIGN KEY (exam_id) REFERENCES exams(exam_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(question_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_exam_question (exam_id, question_id)
);

-- Create Exam_Attempts table
CREATE TABLE exam_attempts (
    attempt_id INT PRIMARY KEY AUTO_INCREMENT,
    exam_id INT NOT NULL,
    student_id INT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    submitted_at DATETIME,
    total_marks_obtained DECIMAL(5,2) DEFAULT 0,
    percentage DECIMAL(5,2),
    status ENUM('in_progress', 'submitted', 'timeout', 'cancelled') DEFAULT 'in_progress',
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (exam_id) REFERENCES exams(exam_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_exam_student (exam_id, student_id)
);

-- Create Student_Answers table
CREATE TABLE student_answers (
    answer_id INT PRIMARY KEY AUTO_INCREMENT,
    attempt_id INT NOT NULL,
    question_id INT NOT NULL,
    student_answer TEXT,
    is_correct BOOLEAN,
    marks_obtained DECIMAL(5,2) DEFAULT 0,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (attempt_id) REFERENCES exam_attempts(attempt_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(question_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY uk_attempt_question (attempt_id, question_id)
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_type ON users(user_type);
CREATE INDEX idx_exams_subject ON exams(subject_id);
CREATE INDEX idx_exams_time ON exams(start_time, end_time);
CREATE INDEX idx_questions_subject ON questions(subject_id);
CREATE INDEX idx_attempts_student ON exam_attempts(student_id);
CREATE INDEX idx_attempts_exam ON exam_attempts(exam_id);
CREATE INDEX idx_answers_attempt ON student_answers(attempt_id);

-- Sample Data
INSERT INTO departments (dept_name, dept_code) VALUES
('Computer Science', 'CS'),
('Information Technology', 'IT'),
('Electronics', 'EC'),
('Mechanical', 'ME'),
('Civil', 'CE');

INSERT INTO users (username, email, password_hash, first_name, last_name, user_type, dept_id) VALUES
('admin', 'admin@exam.com', '$2b$10$example_hash', 'System', 'Administrator', 'admin', 1),
('teacher1', 'teacher1@exam.com', '$2b$10$example_hash', 'John', 'Smith', 'teacher', 1),
('teacher2', 'teacher2@exam.com', '$2b$10$example_hash', 'Jane', 'Doe', 'teacher', 2),
('student1', 'student1@exam.com', '$2b$10$example_hash', 'Alice', 'Johnson', 'student', 1),
('student2', 'student2@exam.com', '$2b$10$example_hash', 'Bob', 'Wilson', 'student', 1),
('student3', 'student3@exam.com', '$2b$10$example_hash', 'Carol', 'Brown', 'student', 2);

INSERT INTO courses (course_code, course_name, description, credits, dept_id, teacher_id, semester, academic_year) VALUES
('CS101', 'Database Management Systems', 'Fundamentals of DBMS', 4, 1, 2, '5', '2024-2025'),
('CS102', 'Web Development', 'Full-stack web development', 3, 1, 2, '5', '2024-2025'),
('IT101', 'Network Security', 'Computer network security', 3, 2, 3, '5', '2024-2025');

INSERT INTO enrollments (student_id, course_id) VALUES
(4, 1), (5, 1), (4, 2), (6, 3);

INSERT INTO subjects (subject_name, subject_code, course_id, description) VALUES
('SQL Fundamentals', 'SQL101', 1, 'Basic SQL queries and operations'),
('Database Design', 'DBD101', 1, 'ER modeling and normalization'),
('Frontend Development', 'FE101', 2, 'HTML, CSS, JavaScript'),
('Backend Development', 'BE101', 2, 'Node.js and Express'),
('Network Protocols', 'NP101', 3, 'TCP/IP and security protocols');

INSERT INTO questions (question_text, question_type, subject_id, difficulty_level, marks, option_a, option_b, option_c, option_d, correct_answer, created_by) VALUES
('What does SQL stand for?', 'multiple_choice', 1, 'easy', 1, 'Structured Query Language', 'Simple Query Language', 'Standard Query Language', 'System Query Language', 'A', 2),
('Which SQL command is used to retrieve data?', 'multiple_choice', 1, 'easy', 1, 'GET', 'SELECT', 'RETRIEVE', 'FETCH', 'B', 2),
('A primary key can have NULL values.', 'true_false', 1, 'medium', 1, NULL, NULL, NULL, NULL, 'False', 2),
('Explain the concept of normalization in database design.', 'descriptive', 2, 'hard', 5, NULL, NULL, NULL, NULL, NULL, 2);

INSERT INTO exams (exam_title, exam_description, subject_id, exam_type, total_marks, duration_minutes, start_time, end_time, created_by) VALUES
('SQL Basics Quiz', 'Test your knowledge of basic SQL concepts', 1, 'quiz', 10, 30, '2024-12-20 10:00:00', '2024-12-20 10:30:00', 2),
('Database Design Midterm', 'Comprehensive exam on database design principles', 2, 'midterm', 50, 120, '2024-12-25 09:00:00', '2024-12-25 11:00:00', 2);

INSERT INTO exam_questions (exam_id, question_id, question_order, marks) VALUES
(1, 1, 1, 1), (1, 2, 2, 1), (1, 3, 3, 1),
(2, 4, 1, 5);

-- Views
CREATE VIEW student_exam_summary AS
SELECT 
    u.user_id,
    u.first_name,
    u.last_name,
    e.exam_title,
    ea.total_marks_obtained,
    ea.percentage,
    ea.status,
    ea.submitted_at
FROM users u
JOIN exam_attempts ea ON u.user_id = ea.student_id
JOIN exams e ON ea.exam_id = e.exam_id
WHERE u.user_type = 'student';

CREATE VIEW teacher_exam_stats AS
SELECT 
    u.user_id,
    u.first_name,
    u.last_name,
    COUNT(e.exam_id) as total_exams,
    AVG(ea.percentage) as avg_performance,
    COUNT(ea.attempt_id) as total_attempts
FROM users u
JOIN exams e ON u.user_id = e.created_by
LEFT JOIN exam_attempts ea ON e.exam_id = ea.exam_id
WHERE u.user_type = 'teacher'
GROUP BY u.user_id, u.first_name, u.last_name;

-- Stored Procedures and Triggers
DELIMITER //

CREATE PROCEDURE CalculateExamResults(IN p_exam_id INT)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    UPDATE exam_attempts ea
    SET 
        total_marks_obtained = (
            SELECT COALESCE(SUM(sa.marks_obtained), 0)
            FROM student_answers sa
            WHERE sa.attempt_id = ea.attempt_id
        ),
        percentage = (
            SELECT COALESCE(SUM(sa.marks_obtained), 0) /
                   (SELECT SUM(eq.marks) FROM exam_questions eq WHERE eq.exam_id = ea.exam_id) * 100
        )
    WHERE ea.exam_id = p_exam_id AND ea.status = 'submitted';
    COMMIT;
END //

CREATE PROCEDURE GetStudentPerformance(IN p_student_id INT, IN p_course_id INT)
BEGIN
    SELECT 
        s.subject_name,
        e.exam_title,
        e.exam_type,
        ea.total_marks_obtained,
        ea.percentage,
        ea.submitted_at
    FROM subjects s
    JOIN exams e ON s.subject_id = e.subject_id
    JOIN exam_attempts ea ON e.exam_id = ea.exam_id
    WHERE ea.student_id = p_student_id
    AND s.course_id = p_course_id
    AND ea.status = 'submitted'
    ORDER BY ea.submitted_at DESC;
END //

CREATE TRIGGER update_exam_attempt_end_time
BEFORE UPDATE ON exam_attempts
FOR EACH ROW
BEGIN
    IF NEW.status = 'submitted' AND OLD.status != 'submitted' THEN
        SET NEW.end_time = NOW();
        SET NEW.submitted_at = NOW();
    END IF;
END //

CREATE TRIGGER calculate_answer_marks
BEFORE INSERT ON student_answers
FOR EACH ROW
BEGIN
    DECLARE question_marks DECIMAL(5,2);
    DECLARE correct_ans VARCHAR(10);
    SELECT marks, correct_answer INTO question_marks, correct_ans
    FROM questions 
    WHERE question_id = NEW.question_id;
    IF NEW.student_answer = correct_ans THEN
        SET NEW.is_correct = TRUE;
        SET NEW.marks_obtained = question_marks;
    ELSE
        SET NEW.is_correct = FALSE;
        SET NEW.marks_obtained = 0;
    END IF;
END //

DELIMITER ;


