const bcrypt = require("bcrypt");

// Import student model
const studentModel = require("../models/student.model");

// Import user model
const {
  findUserById,
  findUserByEmail,
  updateUserEmail,
  updateUserPassword,
} = require("../models/user.model");

// ===================================
// GET MY PROFILE
// ===================================
const getMyProfile = async (req, res) => {
  try {
    const studentId = req.user.student_id;

    const student = await studentModel.getStudentById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    console.error("Profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ===================================
// UPDATE MY PROFILE
// ===================================
const updateMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const studentId = req.user.student_id;

    const {
      name,
      roll_no,
      email,
      phone,
      department,
      admission_date,
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    // 1. Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      !roll_no ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof department !== "string" ||
      !department.trim() ||
      !admission_date
    ) {
      return res.status(400).json({
        success: false,
        message: "All profile fields are required",
      });
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Check student exists
    const student = await studentModel.getStudentById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // 4. Check duplicate email
    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser && existingUser.id !== userId) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // 5. Password change
    const changingPassword = currentPassword || newPassword || confirmPassword;

    let hashedPassword = null;

    if (changingPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "All password fields are required",
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters",
        });
      }

      if (newPassword !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "Passwords do not match",
        });
      }

      const currentUser = await findUserById(userId);

      if (!currentUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const isMatch = await bcrypt.compare(
        currentPassword,
        currentUser.password,
      );

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Current password is incorrect",
        });
      }

      hashedPassword = await bcrypt.hash(newPassword, 10);
    }

    // 6. Update students table
    const updatedRows = await studentModel.updateStudentById(studentId, {
      name: name.trim(),
      roll_no: roll_no.toString().trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      department: department.trim(),
      admission_date,
    });

    if (!updatedRows) {
      return res.status(400).json({
        success: false,
        message: "Student profile was not updated",
      });
    }

    // 7. Update users table email
    await updateUserEmail(userId, normalizedEmail);

    // 8. Update password if requested
    if (hashedPassword) {
      await updateUserPassword(userId, hashedPassword);
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Update profile error:", error);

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

// ===================================
// EXPORT
// ===================================
module.exports = {
  getMyProfile,
  updateMyProfile,
};
