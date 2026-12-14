const db = require("../config/db");

// Create new student
const createStudent = async (studentData) => {
  const { name, roll_no, email, phone, department, admission_date } =
    studentData;

  const [result] = await db.query(
    `INSERT INTO students
    (name, roll_no, email, phone, department, admission_date)
    VALUES (?, ?, ?, ?, ?, ?)`,
    [name, roll_no, email, phone, department, admission_date],
  );

  return result.insertId;
};

// Get student by ID
const getStudentById = async (id) => {
  const [rows] = await db.query(
    `SELECT id, name, roll_no, email, phone,
    department, admission_date
    FROM students WHERE id = ?`,
    [id],
  );

  return rows[0];
};

// Update student
const updateStudentById = async (id, data) => {
  const { name, roll_no, email, phone, department, admission_date } = data;

  const [result] = await db.query(
    `UPDATE students
     SET name = ?, roll_no = ?, email = ?,
     phone = ?, department = ?, admission_date = ?
     WHERE id = ?`,
    [name, roll_no, email, phone, department, admission_date, id],
  );

  return result.affectedRows;
};

// Get all students
const getAllStudents = async () => {
  const [rows] = await db.query(
    `SELECT id, name, roll_no, email, phone,
     department, admission_date
     FROM students
     ORDER BY id DESC`
  );

  return rows;
};

// Delete student by ID
const deleteStudentById = async (id) => {
  const [result] = await db.query(
    "DELETE FROM students WHERE id = ?",
    [id]
  );

  return result.affectedRows;
};


module.exports = {
  createStudent,
  getStudentById,
  updateStudentById,
  getAllStudents,
  deleteStudentById,
};
