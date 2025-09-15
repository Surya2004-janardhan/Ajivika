# Ajivika System - Complete Workflow Documentation

## System Overview

Ajivika is a comprehensive job placement management system consisting of two React Native applications and a shared Node.js/Express backend. The system facilitates job placements for students while providing administrators with powerful management tools.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐
│   Student App   │    │   Admin App     │
│                 │    │                 │
│ - Job Browsing  │    │ - Job Posting   │
│ - Applications  │    │ - Application   │
│ - Notifications │    │   Management    │
│ - Profile Mgmt  │    │ - Analytics     │
└─────────────────┘    └─────────────────┘
         │                       │
         └───────────────────────┘
                 │
        ┌─────────────────┐
        │   Backend API   │
        │                 │
        │ - Express.js    │
        │ - MySQL DB      │
        │ - RESTful APIs  │
        └─────────────────┘
```

## Database Schema

### Core Tables

#### `users`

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
  group VARCHAR(50),
  gender ENUM('male', 'female', 'both'),
  campus ENUM('AEC', 'ACET')
);
```

#### `jobs`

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

#### `applications`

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

#### `notifications`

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

#### `user_tokens`

```sql
CREATE TABLE user_tokens (
  roll_number VARCHAR(20),
  token VARCHAR(255) UNIQUE,
  PRIMARY KEY (roll_number, token),
  FOREIGN KEY (roll_number) REFERENCES users(roll_number)
);
```

## Complete API Reference

### Authentication Endpoints

#### `POST /login`

**Purpose**: Authenticate student login
**Input**:

```json
{
  "roll_number": "string",
  "password": "string"
}
```

**Output**:

```json
{
  "success": true
}
```

**Process**: Validates credentials against users table

#### `POST /verify-token`

**Purpose**: Verify device token for auto-login
**Input**:

```json
{
  "token": "string"
}
```

**Output**:

```json
{
  "valid": true,
  "roll_number": "string"
}
```

#### `POST /store-token`

**Purpose**: Store device token for notifications
**Input**:

```json
{
  "roll_number": "string",
  "token": "string"
}
```

**Output**:

```json
{
  "success": true
}
```

#### `DELETE /delete-token`

**Purpose**: Remove device token on logout
**Input**:

```json
{
  "token": "string"
}
```

**Output**:

```json
{
  "success": true
}
```

### User Management Endpoints

#### `GET /users/:roll_number`

**Purpose**: Get basic user information
**Output**:

```json
{
  "roll_number": "string",
  "user_name": "string",
  "phone_number": "string"
}
```

#### `GET /users?userId={roll_number}`

**Purpose**: Get complete user profile
**Output**: Full user object with all fields

### Job Management Endpoints

#### `GET /jobs`

**Purpose**: Get all active jobs (expiry_date >= today)
**Output**: Array of job objects
**Filtering**: Automatically filters by expiry date

#### `GET /jobs/:id`

**Purpose**: Get detailed job information
**Output**: Single job object
**Validation**: Checks if job exists and not expired

#### `POST /jobs` (Admin Only)

**Purpose**: Create new job posting
**Input**:

```json
{
  "job_title": "string",
  "company_name": "string",
  "location": "string",
  "description": "string",
  "requirements": "string",
  "group": "string",
  "salary": "string",
  "eligibility": "string",
  "job_type": "string",
  "expiry_date": "YYYY-MM-DD",
  "type": "job|internship|hackathon",
  "gender": "male|female|both",
  "backlogs": 0
}
```

**Output**:

```json
{
  "success": true,
  "message": "Job added successfully",
  "jobId": 123
}
```

#### `DELETE /jobs/:jobId` (Admin Only)

**Purpose**: Delete job posting
**Output**:

```json
{
  "success": true,
  "message": "Job deleted successfully"
}
```

### Application Endpoints

#### `GET /applications/check?roll_number={}&job_id={}`

**Purpose**: Check if student has already applied
**Output**:

```json
{
  "registered": false
}
```

#### `POST /applications`

**Purpose**: Submit job application
**Input**:

```json
{
  "roll_number": "string",
  "job_id": 123,
  "name": "string",
  "mail": "string",
  "contact": "string",
  "backlogs": 0,
  "year_of_passedout": 2024,
  "group": "string",
  "gender": "string",
  "campus": "AEC|ACET"
}
```

**Output**:

```json
{
  "success": true,
  "applicationId": 456
}
```

#### `GET /applications?userId={roll_number}`

**Purpose**: Get student's applications with job details
**Output**: Array of applications joined with job data

#### `GET /jobs/:jobId/dashboard` (Admin Only)

**Purpose**: Get all applications for a specific job
**Output**: Array of application objects for the job

### Notification Endpoints

#### `GET /notifications?userId={roll_number}`

**Purpose**: Get user's notifications
**Output**: Array of notification objects ordered by creation date

#### `POST /notifications/read`

**Purpose**: Mark notification as read
**Input**:

```json
{
  "notificationId": 123,
  "userId": "string"
}
```

**Output**:

```json
{
  "success": true
}
```

## Complete Workflow

### 1. Student Registration Process

```
Student Registration (Not implemented in current API)
↓
Admin manually adds student to database
```

### 2. Student Login Flow

```
Student opens app
↓
Token verification (if exists)
↓
Login screen (if no valid token)
↓
Enter roll_number + password
↓
API: POST /login
↓
Success: Store token + Navigate to Home
Failure: Show error
```

### 3. Job Browsing Flow

```
Student logs in
↓
API: GET /jobs (fetches active jobs)
↓
Client-side filtering based on:
  - Gender match
  - Backlogs <= job.backlogs
  - Year in eligibility array
  - Group in job.group array
↓
Display filtered jobs
```

### 4. Job Application Flow

```
Student selects job
↓
API: GET /jobs/:id (detailed view)
↓
API: GET /applications/check (prevent duplicate)
↓
If not applied: Show apply button
↓
Student clicks apply
↓
API: POST /applications
↓
Success: Show confirmation
```

### 5. Admin Job Posting Flow

```
Admin opens app
↓
Views existing jobs (API: GET /jobs)
↓
Clicks "Add Job"
↓
Fills form with job details
↓
API: POST /jobs
↓
Success: Job added to database
```

### 6. Admin Application Review Flow

```
Admin selects job from dashboard
↓
API: GET /jobs/:jobId/dashboard
↓
Displays all applications
↓
Can filter/search applications
↓
Can export to Excel
```

### 7. Notification System Flow

```
System event occurs (new job, application update)
↓
Insert into notifications table
↓
Student opens Updates screen
↓
API: GET /notifications?userId={roll_number}
↓
Display notifications
↓
Student can mark as read
```

## Business Logic Rules

### Job Eligibility Filtering

Jobs are filtered for students based on:

1. **Gender**: job.gender must be 'both' or match user.gender
2. **Backlogs**: user.backlogs <= job.backlogs
3. **Year**: user.year_of_passedout must be in job.eligibility array
4. **Group**: user.group must be in job.group array

### Job Status

- **Active**: expiry_date >= CURRENT_DATE
- **Expired**: expiry_date < CURRENT_DATE

### Application Constraints

- One application per student per job
- Applications include complete student profile data
- Applications are timestamped with applied_date

## Data Flow Diagrams

### Student App Data Flow

```
User Interface
    ↓
React Native Components
    ↓
API Calls (Fetch)
    ↓
Express Server
    ↓
MySQL Database
    ↓
Response Flow (Reverse)
```

### Admin App Data Flow

```
Admin Interface
    ↓
React Native Components
    ↓
API Calls (Fetch)
    ↓
Express Server
    ↓
MySQL Database
    ↓
Response + File Export
```

## Error Handling

### Common Error Responses

```json
{
  "error": "Database error"
}
```

```json
{
  "error": "Job not found or expired"
}
```

```json
{
  "error": "Missing required fields"
}
```

### HTTP Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `404`: Not Found
- `500`: Internal Server Error

## Security Measures

1. **Input Validation**: All inputs validated on both client and server
2. **SQL Injection Prevention**: Parameterized queries
3. **Password Storage**: Plain text (should be hashed in production)
4. **Token Management**: Secure token storage and cleanup
5. **CORS**: Enabled for cross-origin requests

## Performance Considerations

1. **Database Indexing**: Primary keys and foreign keys indexed
2. **Query Optimization**: Efficient JOINs and WHERE clauses
3. **Pagination**: Not implemented (consider for large datasets)
4. **Caching**: Not implemented (consider Redis for frequently accessed data)

## Deployment Architecture

### Development

- Local MySQL database
- Node.js server on port 5000
- React Native apps with Expo
- IP-based API configuration

### Production Considerations

- Environment variables for configuration
- Password hashing (bcrypt)
- HTTPS encryption
- Database connection pooling
- Load balancing for multiple servers
- CDN for static assets

## Monitoring & Logging

### Server Logs

- Database connection status
- API request/response logging
- Error logging with stack traces

### Client Logging

- Network request failures
- User action tracking
- Error boundaries for crashes

## Future Enhancements

### Phase 1

- [ ] User registration system
- [ ] Password hashing
- [ ] Email notifications
- [ ] Application status tracking

### Phase 2

- [ ] Interview scheduling
- [ ] Resume upload
- [ ] Advanced analytics
- [ ] Mobile push notifications

### Phase 3

- [ ] Multi-tenant support
- [ ] API rate limiting
- [ ] Audit logging
- [ ] Integration with external ATS

## Troubleshooting

### Common Issues

1. **Connection Refused**

   - Check server IP in config.js
   - Ensure server is running on port 5000
   - Verify firewall settings

2. **Database Errors**

   - Check MySQL connection credentials
   - Verify database and table existence
   - Check user permissions

3. **Token Issues**

   - Clear app data and re-login
   - Check token storage implementation
   - Verify token expiry logic

4. **Job Filtering Problems**
   - Verify user profile data completeness
   - Check job eligibility criteria format
   - Debug filtering logic in HomeScreen.js

### Debug Mode

Set `DEBUG=true` in environment for verbose logging
