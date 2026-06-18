const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path = require("path");  

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 ADD THIS LINE (IMPORTANT FIX)
app.use(express.static(__dirname));

const SECRET_KEY = "mysecretkey";

/* ---------------- DATABASE ---------------- */
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root123",
    database: "habit_tracker"
});



db.connect((err) => {
    if (err) {
        console.log("❌ DB Connection Failed:", err);
    } else {
        console.log("✅ MySQL Connected Successfully");
    }
});
function getUserId(email, callback) {
    db.query(
        "SELECT id FROM users WHERE email = ?",
        [email],
        (err, result) => {

            if (result.length === 0) {
                return callback(null);
            }

            callback(result[0].id);
        }
    );
}
/* ---------------- REGISTER ---------------- */
app.post("/register", async (req, res) => {
    const { email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        (err, result) => {

            if (result.length > 0) {
                return res.json({ message: "User already exists" });
            }

            db.query(
                "INSERT INTO users (email, password) VALUES (?, ?)",
                [email, hashedPassword],
                (err2, result2) => {
                    res.json({ message: "User registered successfully" });
                }
            );
        }
    );
});

/* ---------------- LOGIN ---------------- */
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, result) => {

            if (result.length === 0) {
                return res.json({ message: "User not found" });
            }

            const user = result[0];

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.json({ message: "Wrong password" });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email },
                SECRET_KEY,
                { expiresIn: "1h" }
            );

            res.json({
                message: "Login successful",
                user: {
                    id: user.id,
                    email: user.email
                },
                token
            });
        }
    );
});

app.post("/forgot-password", (req, res) => {

    console.log("Forgot Password Route Hit");

    const { email } = req.body;

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({ message: "Server Error" });
            }

            if (result.length === 0) {
                return res.json({
                    message: "No account found with this email"
                });
            }

            res.json({
                message: "Email found successfully"
            });
        }
    );
});

app.post("/send-otp", (req, res) => {

    const { email } = req.body;

    db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {

        if (err) {
            console.log(err);
            return res.json({ message: "Server error" });
        }

        if (result.length === 0) {
            return res.json({ message: "Email not registered" });
        }

        // Generate OTP
        let otp = Math.floor(100000 + Math.random() * 900000);

        // Save OTP in DB
        db.query(
            "INSERT INTO otp_codes (email, otp) VALUES (?, ?)",
            [email, otp],
            (err2) => {
                if (err2) {
                    console.log(err2);
                    return res.json({ message: "DB error" });
                }

                // 🔥 PRINT OTP IN CONSOLE (NO EMAIL)
                console.log("=================================");
                console.log("OTP FOR:", email);
                console.log("OTP IS:", otp);
                console.log("=================================");

                res.json({
                    message: "OTP generated successfully (check server console)"
                });
            }
        );
    });
});

app.post("/verify-otp", (req, res) => {

    const { email, otp } = req.body;

    db.query(
        "SELECT * FROM otp_codes WHERE email=? AND otp=?",
        [email, otp],
        (err, result) => {

            if (result.length === 0) {
                return res.json({ message: "Invalid OTP" });
            }

            res.json({ message: "OTP verified" });
        }
    );
});

app.post("/reset-password", async (req, res) => {

    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
        return res.json({ message: "Missing fields" });
    }

    try {
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        db.query(
            "UPDATE users SET password = ? WHERE email = ?",
            [hashedPassword, email],
            (err, result) => {

                if (err) {
                    return res.json({ message: "Database Error" });
                }

                res.json({ message: "Password updated successfully" });
            }
        );

    } catch (error) {
        res.json({ message: "Server Error" });
    }
}); 

app.post("/add-habit", (req, res) => {

    const { name, email } = req.body;

    db.query(
        "SELECT id FROM users WHERE email = ?",
        [email],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({ message: "Server error" });
            }

            if (!result || result.length === 0) {
                return res.json({ message: "User not found" });
            }

            let user_id = result[0].id;

            db.query(
                "INSERT INTO habits (user_id, habit_name, status) VALUES (?, ?, 'Pending')",
                [user_id, name],
                (err2) => {

                    if (err2) {
                        console.log(err2);
                        return res.json({ message: "Error" });
                    }

                    res.json({ message: "Added" });
                }
            );
        }
    );
});

app.post("/get-habits", (req, res) => {

    const { email } = req.body;

    db.query(
        "SELECT id FROM users WHERE email = ?",
        [email],
        (err, result) => {

            if (result.length === 0) {
                return res.json([]);
            }

            let user_id = result[0].id;

            db.query(
                "SELECT * FROM habits WHERE user_id = ?",
                [user_id],
                (err2, result2) => {

                    res.json(result2);
                }
            );
        }
    );
});
app.post("/delete-habit", (req, res) => {

    const { id } = req.body;

    db.query(
        "DELETE FROM habits WHERE id = ?",
        [id],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({ message: "Error" });
            }

            res.json({ message: "Deleted" });
        }
    );
});
app.post("/update-habit", (req, res) => {

    const { id, status } = req.body;

    let completedDate = null;

    if (status === "Completed") {
        completedDate = new Date().toISOString().split("T")[0];
    }

    db.query(
        "UPDATE habits SET status=?, completed_date=? WHERE id=?",
        [status, completedDate, id],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({ message: "Error" });
            }

            res.json({ message: "Updated" });
        }
    );
});

/* ---------------- START SERVER ---------------- */
app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});

