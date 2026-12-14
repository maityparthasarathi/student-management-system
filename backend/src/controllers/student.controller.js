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

    // 1. Check whether at least one field is provided
    const profileFields = [
      "name",
      "roll_no",
      "email",
      "phone",
      "department",
      "admission_date",
    ];

    const hasProfileUpdate = profileFields.some(
      (field) => req.body[field] !== undefined,
    );

    const changingPassword =
      currentPassword !== undefined ||
      newPassword !== undefined ||
      confirmPassword !== undefined;

    if (!hasProfileUpdate && !changingPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }

    // 2. Check student exists
    const student = await studentModel.getStudentById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // 3. Validate only provided fields
    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid name",
      });
    }

    if (
      roll_no !== undefined &&
      (roll_no === null || !roll_no.toString().trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid roll number",
      });
    }

    if (email !== undefined && (typeof email !== "string" || !email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email",
      });
    }

    if (phone !== undefined && (typeof phone !== "string" || !phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number",
      });
    }

    if (
      department !== undefined &&
      (typeof department !== "string" || !department.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid department",
      });
    }

    if (admission_date !== undefined && !admission_date) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission date",
      });
    }

    // 4. Keep old values if fields are not provided
    const normalizedEmail =
      email !== undefined ? email.trim().toLowerCase() : student.email;

    const updatedStudent = {
      name: name !== undefined ? name.trim() : student.name,
      roll_no:
        roll_no !== undefined ? roll_no.toString().trim() : student.roll_no,
      email: normalizedEmail,
      phone: phone !== undefined ? phone.trim() : student.phone,
      department:
        department !== undefined ? department.trim() : student.department,
      admission_date:
        admission_date !== undefined ? admission_date : student.admission_date,
    };

    // 5. Check duplicate email
    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser && existingUser.id !== userId) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // 6. Password change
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

    // 7. Update students table
    const updatedRows = await studentModel.updateStudentById(
      studentId,
      updatedStudent,
    );

    if (!updatedRows) {
      return res.status(400).json({
        success: false,
        message: "Student profile was not updated",
      });
    }

    // 8. Update users table email
    await updateUserEmail(userId, normalizedEmail);

    // 9. Update password if requested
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
