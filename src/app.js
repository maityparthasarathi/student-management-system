const express=require("express")
const db=require("./config/db")
const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/student.routes");
const adminRoutes = require("./routes/admin.routes");
const app = express();
app.use(express.json());
app.use("/api/students", studentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.get("/", (req, res) => {
  res.send("Student Management Server is Running!");
});

//get

app.get("/students", async (req, res) => {
  try {
    const [students] = await db.query("SELECT * FROM students");

    res.json(students);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Database error" });
  }
});
//post request
app.post("/students", async (req, res) => {
  try {
    const { name, roll_no, email, phone, department, admission_date } =
      req.body;

    const sql = `
      INSERT INTO students
      (name, roll_no, email, phone, department, admission_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      name,
      roll_no,
      email,
      phone,
      department,
      admission_date,
    ]);

    res.status(201).json({
      message: "Student added successfully",
      studentId: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


//put
app.put("/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, roll_no, email, phone, department, admission_date } =
      req.body;

    const sql = `
      UPDATE students
      SET name = ?, roll_no = ?, email = ?, phone = ?,
          department = ?, admission_date = ?
      WHERE id = ?
    `;

    const [result] = await db.query(sql, [
      name,
      roll_no,
      email,
      phone,
      department,
      admission_date,
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student updated successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//delete

app.delete("/students/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const sql = "DELETE FROM students WHERE id = ?";

    const [result] = await db.query(sql, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});



module.exports=app;