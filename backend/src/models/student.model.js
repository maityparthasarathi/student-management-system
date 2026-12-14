const db = require("../config/db");

// Create new student
const createStudent = async (studentData, connection = db) => {
  const { name, roll_no, email, phone, department, admission_date } =
    studentData;

  const [result] = await connection.query(
    `INSERT INTO students
    (name, roll_no, email, phone, department, admission_date)
    VALUES (?, ?, ?, ?, ?, ?)`,
    [name, roll_no, email, phone, department, admission_date]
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
     ORDER BY id DESC`,
  );

  return rows;
};

// Delete student and associated user account
const deleteStudentById = async (id) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Delete associated user account
    await connection.query("DELETE FROM users WHERE student_id = ?", [id]);

    // Delete student record
    const [result] = await connection.query(
      "DELETE FROM students WHERE id = ?",
      [id],
    );

    await connection.commit();

    return result.affectedRows;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Export all functions
module.exports = {
  createStudent,
  getStudentById,
  updateStudentById,
  getAllStudents,
  deleteStudentById,
};
