const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const app = express();
app.use(express.json());
app.use(cors());

// ✅ Create a MySQL connection (not pool)
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "77026", // Set your MySQL password
  database: "ajivika",
  port: 3306,
});

// ✅ Connect to database
db.connect((err) => {
  if (err) {
    console.error("Database connection failed: " + err.stack);
    return;
  }
  console.log("Connected to MySQL database");
});


app.get("/users/:roll_number", (req, res) => {
  const { roll_number } = req.params;

  const sql = "SELECT roll_number, user_name, phone_number FROM users WHERE roll_number = ?";
  db.query(sql, [roll_number], (err, results) => {
    if (err) {
      console.error("Error fetching user:", err.message);
      return res.status(500).json({ error: "Database error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(results[0]); // return the single user record
  });
});


app.get('/notifications', (req, res) => {
  const { userId } = req.query;
  
  db.query(
    'SELECT * FROM notifications WHERE roll_number = ? ORDER BY created_at DESC',
    [userId],
    (err, results) => {
      if (err) {
        console.error("DB error fetching notifications:", err);
        return res.status(500).json({ error: "Database error" });
      }
      
      res.json(results);
    }
  );
});

app.post('/notifications/read', (req, res) => {
  const { notificationId, userId } = req.body;
  
  db.query(
    'UPDATE notifications SET is_read = 1 WHERE id = ? AND roll_number = ?',
    [notificationId, userId],
    (err, results) => {
      if (err) {
        console.error("DB error updating notification:", err);
        return res.status(500).json({ success: false, error: "Database error" });
      }
      
      res.json({ success: true });
    }
  );
});

app.post("/login", async (req, res) => {
  const { roll_number, password } = req.body;

  try {
    const [rows] = await db.promise().query(
      "SELECT * FROM users WHERE roll_number = ? AND password = ?",
      [roll_number, password]
    );

    if (rows.length > 0) {
      res.json({ success: true });
    } else {
      res.json({ success: false });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

app.post("/verify-token", (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ valid: false, message: "Token is required" });
  }
  db.query(
    "SELECT roll_number FROM user_tokens WHERE token = ? LIMIT 1",
    [token],
    (err, results) => {
      if (err) {
        console.error("💥 Error verifying token:", err);
        return res.status(500).json({ valid: false, message: "Server error" });
      }

      if (results.length > 0) {
        const roll_number = results[0].roll_number;
        return res.json({ valid: true, roll_number });
      } else {
        return res.status(401).json({ valid: false, message: "Invalid or expired token" });
      }
    }
  );
});


app.post('/store-token', (req, res) => {
  const { roll_number, token } = req.body;

  // Assuming `db.query` uses callback-based syntax
  db.query(
    'INSERT INTO user_tokens (roll_number, token) VALUES (?, ?)',
    [roll_number, token],
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: 'DB Error' });
      }
      res.json({ success: true });
    }
  );
});


app.delete('/delete-token', (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ success: false, message: "Token is required" });
  }

  db.query(
    'DELETE FROM user_tokens WHERE token = ?',
    [token],
    (err, results) => {
      if (err) {
        console.error("DB error during token deletion:", err);
        return res.status(500).json({ success: false, message: "Database error" });
      }

      res.json({ success: true });
    }
  );
});

app.get('/users', (req, res) => {
  const userId = req.query.userId;
  const query = 'SELECT * FROM users WHERE roll_number = ?';
  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).send('Database error');
    }
    res.json(results[0]);
  });
});


app.get('/applications', (req, res) => {
  const { userId } = req.query;
  
  db.query(`
    SELECT a.*, j.job_title, j.company_name, j.company_logo 
    FROM applications a
    JOIN jobs j ON a.job_id = j.id
    WHERE a.roll_number = ?
    ORDER BY a.applied_date DESC
  `, [userId], (err, results) => {
    if (err) {
      console.error("DB error fetching applications:", err);
      return res.status(500).json({ error: "Database error" });
    }
    
    res.json(results);
  });
});


app.get('/jobs', (req, res) => {
  db.query(`
    SELECT * FROM jobs 
    WHERE expiry_date >= CURRENT_DATE
    ORDER BY posted_date DESC
  `, (err, results) => {
    if (err) {
      console.error("DB error fetching jobs:", err);
      return res.status(500).json({ error: "Database error" });
    }
    
    res.json(results);
  });
});


app.get('/jobs/:id', (req, res) => {
  const jobId = req.params.id;
  
  db.query(`
    SELECT * FROM jobs 
    WHERE id = ? 
    AND expiry_date >= CURRENT_DATE
  `, [jobId], (err, results) => {
    if (err) {
      console.error("DB error fetching job details:", err);
      return res.status(500).json({ error: "Database error" });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: "Job not found or expired" });
    }
    
    res.json(results[0]);
  });
});

app.get('/applications/check', (req, res) => {
  const { roll_number, job_id } = req.query;
  
  if (!roll_number || !job_id) {
    return res.status(400).json({ error: "Missing roll_number or job_id" });
  }
  
  db.query(`
    SELECT COUNT(*) AS count 
    FROM applications 
    WHERE roll_number = ? 
    AND job_id = ?
  `, [roll_number, job_id], (err, results) => {
    if (err) {
      console.error("DB error checking application:", err);
      return res.status(500).json({ error: "Database error" });
    }
    
    res.json({ registered: results[0].count > 0 });
  });
});


app.post('/applications', (req, res) => {
  const {
    roll_number,
    job_id,
    name,
    mail,
    contact,
    backlogs,
    year_of_passedout,
    group,
    gender,
    campus
  } = req.body;
  // Validate required fields
  if (!roll_number || !job_id || !name || !mail) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  db.query(`
    INSERT INTO applications (
      roll_number,
      job_id,
      name,
      mail,
      contact,
      backlogs,
      year_of_passedout,
      \`group\`,
      gender,
      applied_date,
      campus
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?)
  `, [
    roll_number,
    job_id,
    name,
    mail,
    contact,
    backlogs,
    year_of_passedout,
    group,
    gender,
    campus
  ], (err, results) => {
    if (err) {
      console.error("DB error creating application:", err);
      return res.status(500).json({ error: "Failed to create application" });
    }
    
    res.json({ success: true, applicationId: results.insertId });
  });
});



// ✅ Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
