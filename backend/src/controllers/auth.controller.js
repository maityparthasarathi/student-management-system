const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const db = require("../config/db");

const { createStudent } = require("../models/student.model");
const { findUserByEmail, createUser } = require("../models/user.model");

const { validateRegister } = require("../validators/user.validator");
const { sendRegistrationEmail } = require("../config/mail");

// Register student
const register = async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const {
      name,
      roll_no,
      email,
      phone,
      department,
      admission_date,
      password,
    } = req.body;

    // Validate registration data
    const { isValid, errors } = validateRegister(req.body);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    if (!roll_no || !department || !admission_date) {
      return res.status(400).json({
        success: false,
        message: "Roll number, department and admission date are required",
      });
    }

    // Check existing email
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Get database connection
    connection = await db.getConnection();

    // Start transaction
    await connection.beginTransaction();
    transactionStarted = true;

    // Create student
    const studentId = await createStudent(
      {
        name,
        roll_no,
        email: normalizedEmail,
        phone,
        department,
        admission_date,
      },
      connection,
    );

    // Create user account
    await createUser(
      {
        student_id: studentId,
        email: normalizedEmail,
        password: hashedPassword,
      },
      connection,
    );

    // Save both records permanently
    await connection.commit();
    transactionStarted = false;

    // Release connection
    connection.release();
    connection = null;

    // Send registration email
    let emailSent = false;

    try {
      await sendRegistrationEmail(normalizedEmail, name);
      emailSent = true;
    } catch (emailError) {
      console.error("Email error:", emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      emailSent,
    });
  } catch (error) {
    // Rollback if transaction fails
    if (connection) {
      if (transactionStarted) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error("Rollback error:", rollbackError.message);
        }
      }

      connection.release();
    }

    console.error("Registration error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email or roll number already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Login student
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await findUserByEmail(email.trim().toLowerCase());

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        student_id: user.student_id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        student_id: user.student_id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  register,
  login,
};
