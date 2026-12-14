const express = require("express");
const router = express.Router();

const { verifyToken, allowRoles } = require("../middleware/auth.middleware");

const {
  getStudents,
  getStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/admin.controller");

// All routes require Admin login
router.use(verifyToken, allowRoles("admin"));

// Get all students
router.get("/students", getStudents);

// Get student by ID
router.get("/students/:id", getStudent);

// Update student by ID
router.put("/students/:id", updateStudent);
// Delete student by ID
router.delete("/students/:id", deleteStudent);

module.exports = router;
