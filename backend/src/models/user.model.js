const db = require("../config/db");

// Find user by email
const findUserByEmail = async (email) => {
  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

  return rows[0];
};

// Create new user
const createUser = async (userData, connection = db) => {
  const { student_id, email, password } = userData;

  const [result] = await connection.query(
    `INSERT INTO users (student_id, email, password)
     VALUES (?, ?, ?)`,
    [student_id, email, password]
  );

  return result.insertId;
};

// Find user by ID
const findUserById = async (id) => {
  const [rows] = await db.query(
    "SELECT id, student_id, email, password, role FROM users WHERE id = ?",
    [id],
  );

  return rows[0];
};

const updateUserEmail = async (userId, email) => {
  const [result] = await db.query(`UPDATE users SET email = ? WHERE id = ?`, [
    email,
    userId,
  ]);

  return result.affectedRows;
};

const updateUserPassword = async (userId, hashedPassword) => {
  const [result] = await db.query(
    `UPDATE users SET password = ? WHERE id = ?`,
    [hashedPassword, userId],
  );

  return result.affectedRows;
};


module.exports = {
  findUserByEmail,
  createUser,
  findUserById,
  updateUserEmail,
  updateUserPassword,
};
