const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});


const sendRegistrationEmail = async (email, name) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Registration Successful",

    text: `Hello ${name},

Your registration was successful.

Thank you for registering with our Student Management System.

Regards,
Student Management System`,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendRegistrationEmail };
