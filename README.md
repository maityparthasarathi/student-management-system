# Student Management System

A Student Management System REST API built using **Node.js, Express.js and MySQL**. The project provides student registration, authentication, profile management and admin-level student management.

## 🚀 Features

### Authentication
- Student registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Role-based access control
- Registration confirmation email using Nodemailer

### Student
- View own profile
- Update own profile
- Update account details

### Admin
- View all students
- View student details by ID
- Update student information

### Security
- JWT authentication middleware
- Student and Admin role authorization
- Password hashing
- Input validation

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API |
| MySQL | Database |
| mysql2 | MySQL connection |
| JWT | Authentication |
| bcrypt | Password hashing |
| Nodemailer | Email service |
| Validator | Input validation |

## 📁 Project Structure

```text
student-management-system/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── validators/
│   │
│   ├── server.js
│   ├── package.json
│   └── .gitignore
│
├── frontend/
│   └── README.md
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/maityparthasarathi/student-management-system.git
```

### 2. Navigate to Backend

```bash
cd student-management-system/backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add your own configuration:

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=student_management
DB_PORT=3306

JWT_SECRET=your_secret_key

EMAIL_USER=your_email@gmail.com
EMAIL_APP_PASSWORD=your_gmail_app_password
```

**Important:** Never upload your `.env` file or real credentials to GitHub.

### 5. Configure MySQL

Create the `student_management` database in MySQL and configure the required `students` and `users` tables.

### 6. Start the Server

```bash
node server.js
```

Server runs at:

```text
http://localhost:3000
```

## 🔗 API Endpoints

Base URL: `http://localhost:3000`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Login |

### Student APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/students/me` | View own profile |
| PUT | `/api/students/me` | Update own profile |

These endpoints require a valid Student JWT token.

### Admin APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/students` | Get all students |
| GET | `/api/admin/students/:id` | Get student by ID |
| PUT | `/api/admin/students/:id` | Update student by ID |

These endpoints require a valid Admin JWT token.

## 🧪 API Testing

APIs can be tested using **Postman**.

For protected endpoints, provide the JWT token using:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🔮 Future Improvements

- Frontend development
- Admin dashboard
- Student search and filtering
- Pagination
- Improved API documentation
- More comprehensive testing

## 👨‍💻 Author

**Partha Sarathi Maity**

GitHub: [@maityparthasarathi](https://github.com/maityparthasarathi)

---

⭐ If you find this project useful, consider giving it a star!