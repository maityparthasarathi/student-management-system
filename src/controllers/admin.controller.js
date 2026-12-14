const {
  getAllStudents,
  getStudentById,
  updateStudentById,
  deleteStudentById,
} = require("../models/student.model");


const getStudents = async (req, res) => {
  try {
    const students = await getAllStudents();

    return res.status(200).json({
      success: true,
      total: students.length,
      students,
    });
  } catch (error) {
    console.error("Get students error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const getStudent = async (req, res) => {
  try {
    const student = await getStudentById(req.params.id);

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
    console.error("Get student error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const updateStudent = async (req, res) => {
  try {
    const studentId = req.params.id;

    const { name, roll_no, email, phone, department, admission_date } =
      req.body;

    if (
      !name ||
      !roll_no ||
      !email ||
      !phone ||
      !department ||
      !admission_date
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

const deleteStudent = async (req, res) => {
  try {
    const studentId = req.params.id;

    // Check student exists
    const student = await getStudentById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Delete student
    const deleted = await deleteStudentById(studentId);

    if (!deleted) {
      return res.status(400).json({
        success: false,
        message: "Student could not be deleted",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    console.error("Delete student error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


    const student = await getStudentById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const updated = await updateStudentById(studentId, {
      name,
      roll_no,
      email: email.trim().toLowerCase(),
      phone,
      department,
      admission_date,
    });

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
    });
  } catch (error) {
    console.error("Update student error:", error);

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


module.exports = {
  getStudents,
  getStudent,
  updateStudent,
};
