const validator = require("validator");

const validateRegister = (data) => {
  const errors = {};

  // Name validation
  const name = typeof data.name === "string" ? data.name.trim() : "";

  if (!name) {
    errors.name = "Name is required";
  } else if (!/^[\p{L}\s]+$/u.test(name)) {
    errors.name = "Name must contain only letters and spaces";
  }

  // Email validation
  const email =
    typeof data.email === "string" ? data.email.trim().toLowerCase() : "";

  if (!email) {
    errors.email = "Email is required";
  } else if (!validator.isEmail(email)) {
    errors.email = "Invalid email address";
  }

  // Phone validation
  const phone = typeof data.phone === "string" ? data.phone.trim() : "";

  if (!phone) {
    errors.phone = "Phone number is required";
  } else if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number";
  }

  // Password validation
  if (!data.password) {
    errors.password = "Password is required";
  } else if (typeof data.password !== "string" || data.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

module.exports = { validateRegister };
