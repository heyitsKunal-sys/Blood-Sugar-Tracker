import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pool from "./config/db.js";
import  authRoutes from "./routes/authRoutes.js";
import readingRoutes from "./routes/readingRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

dotenv.config()
const app = express()

app.use(cors())
app.use(express.json())
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);


app.get('/', (req, res) => {
    res.json({
        message: "its working"
    })
})

const PORT = process.env.PORT || 5000;

app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json(result.rows);
    } catch (error) {
        console.log(error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});


app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`)
})