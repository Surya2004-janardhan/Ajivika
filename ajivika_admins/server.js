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

app.get('/applications', (req, res) => {
  const { userId } = req.query;
  
  db.query(`
    SELECT a.*, j.job_title, j.company_name, j.company_logo 
    FROM applications a
    JOIN jobs j ON a.job_id = j.id
    WHERE a.user_id = ?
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



app.delete('/jobs/:jobId', (req, res) => {
  const { jobId } = req.params;

  db.query(
    `DELETE FROM jobs WHERE id = ?`,
    [jobId],
    (err, result) => {
      if (err) {
        console.error("DB error deleting job:", err);
        return res.status(500).json({ error: "Database error" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Job not found" });
      }

      res.json({ success: true, message: "Job deleted successfully" });
    }
  );
});


app.get('/applications/check', (req, res) => {
  const { user_id, job_id } = req.query;
  
  if (!user_id || !job_id) {
    return res.status(400).json({ error: "Missing user_id or job_id" });
  }
  
  db.query(`
    SELECT COUNT(*) AS count 
    FROM applications 
    WHERE user_id = ? 
    AND job_id = ?
  `, [user_id, job_id], (err, results) => {
    if (err) {
      console.error("DB error checking application:", err);
      return res.status(500).json({ error: "Database error" });
    }
    
    res.json({ registered: results[0].count > 0 });
  });
});

app.get('/jobs/:jobId/dashboard', (req, res) => {
  const jobId = req.params.jobId;

  const query = `
    SELECT * FROM applications WHERE job_id = ?
    ORDER BY applied_date DESC
  `;

  db.query(query, [jobId], (err, results) => {
    if (err) {
      console.error("DB error fetching job dashboard:", err);
      return res.status(500).json({ error: "Database error" });
    }

    res.json(results);
  });
});



app.post('/jobs', (req, res) => {
  const {
    job_title,
    company_name,
    location,
    description,
    requirements,
    group,
    salary,
    eligibility,
    job_type,
    expiry_date,
    type,
    gender,
    backlogs
  } = req.body;

  if (!job_title || !company_name || !location || !description || !requirements) {
    return res.status(400).json({ error: "Please fill all required fields" });
  }

  db.query(
    `
    INSERT INTO jobs (
      job_title,
      company_name,
      location,
      description,
      requirements,
      \`group\`,
      salary,
      eligibility,
      job_type,
      expiry_date,
      posted_date,
      type,
      gender,
      backlogs
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_DATE, ?, ?, ?)
    `,
    [
      job_title,
      company_name,
      location,
      description,
      requirements,
      group,
      salary,
      eligibility,
      job_type,
      expiry_date,
      type,
      gender,
      backlogs
    ],
    (err, result) => {
      if (err) {
        console.error("DB error adding job:", err);
        return res.status(500).json({ error: "Database error" });
      }

      res.status(201).json({
        success: true,
        message: "Job added successfully",
        jobId: result.insertId
      });
    }
  );
});




// ✅ Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
