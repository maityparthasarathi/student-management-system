const express = require("express");
const router = express.Router();

const { verifyToken, allowRoles } = require("../middleware/auth.middleware");

const {
  getMyProfile,
  updateMyProfile,
} = require("../controllers/student.controller");

// Get own profile
router.get("/me", verifyToken, allowRoles("student"), getMyProfile);

// Update own profile
router.put("/me", verifyToken, allowRoles("student"), updateMyProfile);

module.exports = router;
