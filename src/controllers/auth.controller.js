const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { createStudent } = require("../models/student.model");
const { findUserByEmail, createUser } = require("../models/user.model");

const { validateRegister } = require("../validators/user.validator");
const { sendRegistrationEmail } = require("../config/mail");

// Register student
const register = async (req, res) => {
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

    // 1. Validate data
    const { isValid, errors } = validateRegister(req.body);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    // 2. Check required academic details
    if (!roll_no || !department || !admission_date) {
      return res.status(400).json({
        success: false,
        message: "Roll number, department and admission date are required",
      });
    }

    // 3. Check duplicate email
    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create student
    const studentId = await createStudent({
      name,
      roll_no,
      email,
      phone,
      department,
      admission_date,
    });

    // 6. Create user account
    await createUser({
      student_id: studentId,
      email,
      password: hashedPassword,
    });

    // 7. Send confirmation email
    let emailSent = false;

    try {
      await sendRegistrationEmail(email, name);
      emailSent = true;
    } catch (emailError) {
      console.error("Email error:", emailError.message);
    }

    // 8. Send API response
    return res.status(201).json({
      success: true,
      message: "Registration successful",
      emailSent,
    });
  } catch (error) {
    console.error("Registration error:", error);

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

    // 1. Check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 2. Find user by email
    const user = await findUserByEmail(email.trim().toLowerCase());

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 4. Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        student_id: user.student_id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    // 5. Send response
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

module.exports = { register, login };
