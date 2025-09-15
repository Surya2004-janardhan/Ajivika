# Ajivika - Admin Application

## Overview

The Ajivika Admin application is a comprehensive management platform designed for administrators to manage job placements, internships, and hackathons for educational institutions. It provides tools to post opportunities, track applications, analyze candidate data, and export reports.

## Features

### 📊 Dashboard & Analytics

- **Job Overview**: View all posted jobs with status
- **Application Tracking**: Monitor applications per job posting
- **Candidate Analytics**: Statistics by year, campus, and other criteria
- **Real-time Updates**: Live application counts and statistics

### 💼 Job Management

- **Post Jobs**: Create new job postings with detailed requirements
- **Job Categories**: Support for Jobs, Internships, and Hackathons
- **Eligibility Criteria**: Set specific requirements (gender, backlogs, year, group)
- **Expiration Management**: Set expiry dates for automatic deactivation
- **Job Deletion**: Remove outdated or cancelled postings

### 📋 Application Management

- **Application Dashboard**: View all applications for a specific job
- **Advanced Filtering**: Search by roll number, name, email, contact, or group
- **Campus-wise View**: Separate views for AEC and ACET campuses
- **Detailed Profiles**: Complete applicant information display

### 📈 Data Export

- **Excel Export**: Export application data to Excel spreadsheets
- **Comprehensive Reports**: Include all applicant details
- **File Sharing**: Native sharing capabilities for generated reports

### 🔍 Search & Filter

- **Global Search**: Search across all jobs and applications
- **Category Filters**: Filter by job type (Full-time, Internship, Hackathon)
- **Status Filters**: Active vs expired jobs

## Technical Architecture

### Frontend

- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Stack)
- **State Management**: React Hooks
- **UI Components**: Custom components with Expo Vector Icons
- **Charts**: React Native Chart Kit for analytics
- **File Operations**: Expo File System and Sharing

### Backend Integration

- **API Base URL**: `http://10.12.168.192:5000`
- **HTTP Client**: Fetch API
- **Data Format**: JSON

## API Endpoints

### Job Management

```
GET /jobs
Response: Array of all job objects

GET /jobs/:id
Response: Detailed job object

POST /jobs
Body: {
  job_title: string,
  company_name: string,
  location: string,
  description: string,
  requirements: string,
  group: string,
  salary: string,
  eligibility: string,
  job_type: string,
  expiry_date: string,
  type: string,
  gender: string,
  backlogs: number
}
Response: { success: boolean, message: string, jobId: number }

DELETE /jobs/:jobId
Response: { success: boolean, message: string }
```

### Application Tracking

```
GET /applications?userId={user_id}
Response: Array of applications (same as student endpoint)

GET /applications/check?user_id={user_id}&job_id={job_id}
Response: { registered: boolean }

GET /jobs/:jobId/dashboard
Response: Array of applications for specific job
```

## Data Models

### Job

```javascript
{
  id: number,
  job_title: string,
  company_name: string,
  location: string,
  description: string,
  requirements: string,
  group: string,
  salary: string,
  eligibility: string,
  job_type: string,
  expiry_date: string,
  posted_date: string,
  type: string,
  gender: string,
  backlogs: number,
  company_logo: string,
  job_link: string
}
```

### Application

```javascript
{
  roll_number: string,
  job_id: number,
  name: string,
  mail: string,
  contact: string,
  backlogs: number,
  year_of_passedout: number,
  group: string,
  gender: string,
  applied_date: string,
  campus: string
}
```

## Screen Flow

1. **Home Screen**: Job management dashboard with add/edit/delete functionality
2. **Job Dashboard Screen**: Detailed view of applications for a specific job
3. **Add Job Modal**: Form to create new job postings

## Installation & Setup

1. **Install Dependencies**:

   ```bash
   npm install
   ```

2. **Start Development Server**:

   ```bash
   npm start
   ```

3. **Run on Device/Emulator**:
   ```bash
   npm run android  # For Android
   npm run ios      # For iOS
   ```

## Dependencies

### Core Dependencies

- `expo`: ^52.0.46
- `react-native`: 0.76.9
- `react`: 18.3.1
- `@react-navigation/native`: ^7.1.6
- `@react-navigation/native-stack`: ^7.3.10

### UI & Utilities

- `@expo/vector-icons`: ^14.1.0
- `react-native-chart-kit`: ^6.12.0
- `@react-native-community/datetimepicker`: 8.2.0
- `@react-native-picker/picker`: ^2.9.0
- `expo-linear-gradient`: ^14.1.5
- `moment`: ^2.30.1

### File Operations

- `expo-file-system`: ^18.1.10
- `expo-sharing`: ^13.0.1
- `xlsx`: ^0.18.5

### Development

- `jest`: ^29.2.1
- `jest-expo`: ~52.0.6
- `typescript`: ^5.3.3

## Configuration

Update `config.js` with your server IP:

```javascript
const CONFIG = {
  API_BASE_URL: "http://YOUR_SERVER_IP:5000",
};

export default CONFIG;
```

## Database Schema

The application interacts with a MySQL database containing:

- `jobs`: Job postings with eligibility criteria
- `applications`: Student applications with profile data
- `users`: Student profile information

## Key Features Explained

### Job Posting Form

The add job modal includes comprehensive fields:

- **Basic Info**: Title, company, location, salary
- **Details**: Description, requirements, eligibility
- **Criteria**: Gender, backlogs limit, academic groups
- **Type**: Job/Internship/Hackathon classification
- **Dates**: Posting and expiry dates

### Application Dashboard

For each job, admins can:

- View total applications count
- Filter by campus (AEC/ACET)
- Search by candidate details
- Export data to Excel
- View statistics by year and campus

### Excel Export Functionality

- Generates XLSX files with all application data
- Includes headers for all fields
- Supports sharing via native device sharing
- Automatic filename generation with job title and date

## Security Considerations

- Direct database access through API endpoints
- Input validation on job posting forms
- Secure file operations for Excel export
- No direct user authentication (admin access assumed)

## Performance Optimizations

- Efficient API calls with proper error handling
- Local state management for UI responsiveness
- Optimized FlatList rendering for large datasets
- Background file generation for exports

## Future Enhancements

- [ ] User authentication for admins
- [ ] Bulk job posting
- [ ] Advanced analytics dashboard
- [ ] Email notifications to candidates
- [ ] Interview scheduling system
- [ ] Application status management
- [ ] Integration with ATS systems
