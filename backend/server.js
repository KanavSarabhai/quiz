import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect(err => {
    if (err) {
        console.error('Database connection failed:', err.message);
        return;
    }
    console.log('Connected to MySQL Database');
});

// Get all questions
app.get('/api/questions', (req, res) => {
    const query = 'SELECT id, question_text, option_a, option_b, option_c, option_d FROM questions';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Submit results
app.post('/api/results', (req, res) => {
    const { user_name, score, cheating_attempts } = req.body;
    const query = 'INSERT INTO results (user_name, score, cheating_attempts) VALUES (?, ?, ?)';
    db.query(query, [user_name, score, cheating_attempts], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Result saved successfully', id: result.insertId });
    });
});

const PORT = process.env.PORT || 9000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});