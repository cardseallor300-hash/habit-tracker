const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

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

        if (result.length === 0) {
            return res.json({ message: "Email not registered" });
        }

        let otp = Math.floor(100000 + Math.random() * 900000);

        // Save OTP in DB
        db.query(
            "INSERT INTO otp_codes (email, otp) VALUES (?, ?)",
            [email, otp]
        );

        console.log("OTP:", otp);

        // 🔥 EMAIL SEND ADD KARO (THIS IS MISSING PART)
        const nodemailer = require("nodemailer");

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: "yourgmail@gmail.com",
                pass: "your_app_password"
            }
        });

        const mailOptions = {
            from: "yourgmail@gmail.com",
            to: email,
            subject: "Your OTP Code",
            text: `Your OTP is: ${otp}`
        };

        transporter.sendMail(mailOptions, (error, info) => {

            if (error) {
                console.log("EMAIL ERROR:", error);
                return res.json({ message: "OTP generated but email not sent" });
            }

            console.log("EMAIL SENT SUCCESSFULLY");

            res.json({ message: "OTP sent successfully (check email)" });
        });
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

/* ---------------- START SERVER ---------------- */
app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});

