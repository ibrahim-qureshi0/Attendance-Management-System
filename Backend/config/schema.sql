
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- USERS (Admin, Teacher, Student)
CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) UNIQUE NOT NULL,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(20) NOT NULL CHECK (role IN ('admin','teacher','student')),
    created_at  TIMESTAMP DEFAULT NOW()
);

-- DEPARTMENTS
CREATE TABLE departments (
    id    SERIAL PRIMARY KEY,
    name  VARCHAR(100) UNIQUE NOT NULL
);

-- SUBJECTS
CREATE TABLE subjects (
    id             SERIAL PRIMARY KEY,
    name           VARCHAR(150) NOT NULL,
    code           VARCHAR(20) UNIQUE NOT NULL,
    department_id  INT REFERENCES departments(id) ON DELETE SET NULL,
    teacher_id     INT REFERENCES users(id) ON DELETE SET NULL
);

-- STUDENTS (extended info)
CREATE TABLE students (
    id            SERIAL PRIMARY KEY,
    user_id       INT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    roll_number   VARCHAR(30) UNIQUE NOT NULL,
    department_id INT REFERENCES departments(id) ON DELETE SET NULL,
    semester      INT NOT NULL
);

-- ATTENDANCE SESSIONS
CREATE TABLE sessions (
    id          SERIAL PRIMARY KEY,
    subject_id  INT REFERENCES subjects(id) ON DELETE CASCADE,
    teacher_id  INT REFERENCES users(id) ON DELETE SET NULL,
    date        DATE NOT NULL,
    start_time  TIME,
    end_time    TIME,
    created_at  TIMESTAMP DEFAULT NOW()
);

-- ATTENDANCE RECORDS
CREATE TABLE attendance (
    id          SERIAL PRIMARY KEY,
    session_id  INT REFERENCES sessions(id) ON DELETE CASCADE,
    student_id  INT REFERENCES students(id) ON DELETE CASCADE,
    status      VARCHAR(10) NOT NULL CHECK (status IN ('present','absent','late')),
    marked_at   TIMESTAMP DEFAULT NOW(),
    UNIQUE(session_id, student_id)
);

-- ============================================================
--  SEED DATA (Demo)
-- ============================================================

-- Password for all demo users: "password123" (bcrypt hashed)
INSERT INTO departments (name) VALUES ('Computer Science'), ('Electronics'), ('Mechanical');

INSERT INTO users (name, email, password, role) VALUES
('Admin User',        'admin@college.edu',   '$2b$10$YourHashedPasswordHere', 'admin'),
('Prof. Ravi Kumar',  'ravi@college.edu',    '$2b$10$YourHashedPasswordHere', 'teacher'),
('Prof. Priya Sharma','priya@college.edu',   '$2b$10$YourHashedPasswordHere', 'teacher'),
('Arun Patil',        'arun@student.edu',    '$2b$10$YourHashedPasswordHere', 'student'),
('Sneha Desai',       'sneha@student.edu',   '$2b$10$YourHashedPasswordHere', 'student'),
('Rahul Jadhav',      'rahul@student.edu',   '$2b$10$YourHashedPasswordHere', 'student');

INSERT INTO subjects (name, code, department_id, teacher_id) VALUES
('Data Structures',        'CS301', 1, 2),
('Database Management',    'CS302', 1, 2),
('Digital Electronics',    'EC201', 2, 3);

INSERT INTO students (user_id, roll_number, department_id, semester) VALUES
(4, 'CS2021001', 1, 6),
(5, 'CS2021002', 1, 6),
(6, 'CS2021003', 1, 6);