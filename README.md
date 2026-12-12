# Attendance-Management-System

# Attendance Management System

A full-stack web application designed to manage student attendance through separate dashboards for administrators, teachers and students.

## About the Project

The Attendance Management System provides a centralized platform for managing attendance records, viewing reports and organizing attendance-related activities.

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js
- **Database:** PostgreSQL

## Project Structure

```text
Attendance-Management-System/
├── Backend/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── package.json
│   └── server.js
│
├── Frontend/
│   ├── css/
│   ├── js/
│   └── pages/
│
├── .gitignore
└── README.md
```

## Application Modules

- Admin dashboard and management pages
- Teacher dashboard and attendance marking
- Student dashboard and reports
- Authentication routes
- Attendance management routes
- Report export functionality

## Installation and Setup

### Prerequisites
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/ibrahim-qureshi0/Attendance-Management-System.git
```

### 2. Navigate to the backend folder

```bash
cd Attendance-Management-System/Backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `Backend` folder and configure:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
JWT_SECRET=your_secret_key
```

Use your own local database credentials. Never upload your `.env` file.

### 5. Set up PostgreSQL

Create your database and execute the SQL commands from `config/schema.sql`.

### 6. Start the backend

For normal use:

```bash
npm start
```

For development:

```bash
npm run dev
```

### 7. Open the frontend

Open the frontend through the local serving method configured by your project. Ensure the frontend API configuration points to your running backend.
## Author

**Ibrahim Qureshi**

- GitHub: [ibrahim-qureshi0](https://github.com/ibrahim-qureshi0)
- LinkedIn: [Connect with me](https://www.linkedin.com/in/ibrahim-qureshi-50862a36a/)

## Project Status

Developed as a full-stack learning project. Further improvements and enhancements may be added.