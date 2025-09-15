# Ajivika System - Setup Guide

## Prerequisites

- Node.js (v16 or higher)
- MySQL Server
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## Database Setup

### 1. Create Database

```sql
CREATE DATABASE ajivika;
```

### 2. Create Tables

Run the following SQL scripts in order:

#### Users Table

```sql
CREATE TABLE users (
  roll_number VARCHAR(20) PRIMARY KEY,
  user_name VARCHAR(100),
  phone_number VARCHAR(15),
  password VARCHAR(255),
  name VARCHAR(100),
  mail VARCHAR(100),
  contact VARCHAR(15),
  backlogs INT DEFAULT 0,
  year_of_passedout INT,
  `group` VARCHAR(50),
  gender ENUM('male', 'female', 'both'),
  campus ENUM('AEC', 'ACET')
);
```

#### Jobs Table

```sql
CREATE TABLE jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_title VARCHAR(255) NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  description TEXT,
  requirements TEXT,
  `group` VARCHAR(255),
  salary VARCHAR(100),
  eligibility VARCHAR(255),
  job_type VARCHAR(50),
  expiry_date DATE,
  posted_date DATE DEFAULT CURRENT_DATE,
  type ENUM('job', 'internship', 'hackathon'),
  gender ENUM('male', 'female', 'both') DEFAULT 'both',
  backlogs INT DEFAULT 0,
  company_logo VARCHAR(500),
  job_link VARCHAR(500)
);
```

#### Applications Table

```sql
CREATE TABLE applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_number VARCHAR(20),
  job_id INT,
  name VARCHAR(100),
  mail VARCHAR(100),
  contact VARCHAR(15),
  backlogs INT,
  year_of_passedout INT,
  `group` VARCHAR(50),
  gender VARCHAR(10),
  applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  campus VARCHAR(10),
  FOREIGN KEY (roll_number) REFERENCES users(roll_number),
  FOREIGN KEY (job_id) REFERENCES jobs(id)
);
```

#### Notifications Table

```sql
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_number VARCHAR(20),
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (roll_number) REFERENCES users(roll_number)
);
```

#### User Tokens Table

```sql
CREATE TABLE user_tokens (
  roll_number VARCHAR(20),
  token VARCHAR(255) UNIQUE,
  PRIMARY KEY (roll_number, token),
  FOREIGN KEY (roll_number) REFERENCES users(roll_number)
);
```

### 3. Insert Sample Data

#### Sample Users

```sql
INSERT INTO users (roll_number, user_name, phone_number, password, name, mail, contact, backlogs, year_of_passedout, `group`, gender, campus) VALUES
('2021001', 'John Doe', '9876543210', 'password123', 'John Doe', 'john@example.com', '9876543210', 0, 2024, 'CSE', 'male', 'AEC'),
('2021002', 'Jane Smith', '9876543211', 'password123', 'Jane Smith', 'jane@example.com', '9876543211', 1, 2024, 'ECE', 'female', 'ACET');
```

#### Sample Jobs

```sql
INSERT INTO jobs (job_title, company_name, location, description, requirements, `group`, salary, eligibility, job_type, expiry_date, type, gender, backlogs) VALUES
('Software Engineer', 'Tech Corp', 'Bangalore', 'Develop web applications', 'React, Node.js experience', 'CSE,ECE', '8-12 LPA', '2023,2024', 'Full-time', '2025-12-31', 'job', 'both', 2),
('Frontend Intern', 'Startup Inc', 'Remote', 'Work on React projects', 'Basic React knowledge', 'CSE', '15k/month', '2024', 'Internship', '2025-06-30', 'internship', 'both', 0);
```

## Backend Setup

### 1. Navigate to Backend Directory

```bash
cd ajivika_students  # or ajivika_admins (same server)
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Database Connection

Update `server.js` with your MySQL credentials:

```javascript
const db = mysql.createConnection({
  host: "localhost",
  user: "your_mysql_user",
  password: "your_mysql_password",
  database: "ajivika",
  port: 3306,
});
```

### 4. Start Server

```bash
node server.js
```

Server will run on `http://localhost:5000`

## Student App Setup

### 1. Navigate to Student App

```bash
cd ajivika_students
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API URL

Update `config.js`:

```javascript
const CONFIG = {
  API_BASE_URL: "http://YOUR_LOCAL_IP:5000", // Replace with your machine's IP
};
```

### 4. Start App

```bash
npm start
```

### 5. Run on Device

- Scan QR code with Expo Go app
- Or run `npm run android` for Android emulator
- Or run `npm run ios` for iOS simulator

## Admin App Setup

### 1. Navigate to Admin App

```bash
cd ajivika_admins
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API URL

Update `config.js`:

```javascript
const CONFIG = {
  API_BASE_URL: "http://YOUR_LOCAL_IP:5000", // Same as student app
};
```

### 4. Start App

```bash
npm start
```

### 5. Run on Device

Same as student app setup.

## Testing the System

### 1. Student Flow

1. Open student app
2. Login with roll_number: `2021001`, password: `password123`
3. Browse available jobs
4. Apply for a job
5. Check applications in Applications screen

### 2. Admin Flow

1. Open admin app
2. View existing jobs
3. Add a new job using the + button
4. View applications for any job
5. Export data to Excel

## Network Configuration

### For Device Testing

- Ensure both device and server are on same WiFi network
- Find your computer's IP: `ipconfig` (Windows) or `ifconfig` (macOS/Linux)
- Update `config.js` in both apps with this IP
- Disable firewall if connection issues persist

### Port Configuration

- Backend runs on port 5000
- Ensure no other service uses this port
- Update port in `server.js` if needed

## Troubleshooting

### Common Issues

1. **Server won't start**

   - Check MySQL connection
   - Verify database exists
   - Check port availability

2. **Apps can't connect to server**

   - Verify IP address in config.js
   - Check firewall settings
   - Ensure server is running

3. **Database errors**

   - Check table creation
   - Verify foreign key constraints
   - Check data types

4. **Expo build issues**
   - Clear Expo cache: `expo r -c`
   - Reinstall dependencies
   - Check Expo CLI version

### Debug Commands

```bash
# Check server logs
node server.js

# Check database connection
mysql -u root -p ajivika

# Clear Expo cache
expo r -c

# Check app logs
npm start -- --clear
```

## Production Deployment

### Backend Deployment

1. Set up production MySQL database
2. Configure environment variables
3. Use process manager (PM2)
4. Set up reverse proxy (nginx)
5. Enable SSL/HTTPS

### App Deployment

1. Build production APKs/IPAs
2. Submit to app stores
3. Configure production API URLs
4. Set up crash reporting

## Support

For issues or questions:

1. Check the detailed documentation in README files
2. Review server logs for errors
3. Verify database connectivity
4. Test API endpoints with tools like Postman
