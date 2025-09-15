# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
    npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

# Ajivika - Student Application

## Overview

Ajivika is a comprehensive job placement platform designed for students and administrators of educational institutions. The student application allows students to browse job opportunities, internships, and hackathons, apply for positions that match their eligibility criteria, track their applications, and receive notifications about updates.

## Features

### 🔐 Authentication

- **Login**: Secure login using roll number and password
- **Token-based Authentication**: Automatic token verification for seamless sessions
- **Device Token Management**: Support for push notifications via device tokens

### 💼 Job Discovery

- **Browse Opportunities**: View active jobs, internships, and hackathons
- **Smart Filtering**: Jobs are automatically filtered based on:
  - Gender eligibility
  - Maximum allowed backlogs
  - Year of passing eligibility
  - Academic group/stream
- **Search Functionality**: Search jobs by title or company name
- **Categorization**: Separate tabs for Jobs, Internships, and Hackathons

### 📋 Application Management

- **Apply for Jobs**: One-click application with pre-filled user data
- **Application Tracking**: View all submitted applications with status
- **Duplicate Prevention**: Check if already applied for a position
- **Application History**: Chronological view of all applications

### 🔔 Notifications

- **Real-time Updates**: Receive notifications about application status
- **Mark as Read**: Track read/unread notification status
- **Notification History**: View all past notifications

### 👤 Profile Management

- **User Profile**: View personal information
- **Logout**: Secure logout with token cleanup

## Technical Architecture

### Frontend

- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Stack & Tab)
- **State Management**: React Hooks
- **UI Components**: Custom components with Expo Vector Icons
- **Styling**: StyleSheet with responsive design

### Backend Integration

- **API Base URL**: `http://10.12.168.192:5000`
- **HTTP Client**: Fetch API
- **Data Format**: JSON

## API Endpoints

### Authentication

```
POST /login
Body: { roll_number: string, password: string }
Response: { success: boolean }

POST /verify-token
Body: { token: string }
Response: { valid: boolean, roll_number?: string }

POST /store-token
Body: { roll_number: string, token: string }
Response: { success: boolean }

DELETE /delete-token
Body: { token: string }
Response: { success: boolean }
```

### User Management

```
GET /users/:roll_number
Response: { roll_number: string, user_name: string, phone_number: string }

GET /users?userId={roll_number}
Response: User object with full profile data
```

### Notifications

```
GET /notifications?userId={roll_number}
Response: Array of notification objects

POST /notifications/read
Body: { notificationId: number, userId: string }
Response: { success: boolean }
```

### Jobs & Applications

```
GET /jobs
Response: Array of active job objects

GET /jobs/:id
Response: Detailed job object

GET /applications/check?roll_number={roll_number}&job_id={job_id}
Response: { registered: boolean }

POST /applications
Body: {
  roll_number: string,
  job_id: number,
  name: string,
  mail: string,
  contact: string,
  backlogs: number,
  year_of_passedout: number,
  group: string,
  gender: string,
  campus: string
}
Response: { success: boolean, applicationId: number }

GET /applications?userId={roll_number}
Response: Array of user's applications with job details
```

## Data Models

### User

```javascript
{
  roll_number: string,
  user_name: string,
  phone_number: string,
  password: string,
  name: string,
  mail: string,
  contact: string,
  backlogs: number,
  year_of_passedout: number,
  group: string,
  gender: string,
  campus: string
}
```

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

### Notification

```javascript
{
  id: number,
  roll_number: string,
  message: string,
  created_at: string,
  is_read: boolean
}
```

## Screen Flow

1. **Login Screen**: Authentication entry point
2. **Home Screen**: Job browsing with search and filters
3. **Job Details Screen**: Detailed job view with apply functionality
4. **Applications Screen**: View submitted applications
5. **Profile Screen**: User profile management
6. **Updates Screen**: Notification center
7. **Contact Screen**: Support/contact information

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
- `react`: ^18.3.1
- `@react-navigation/native`: ^7.1.6
- `@react-navigation/native-stack`: ^7.3.10
- `@react-navigation/bottom-tabs`: ^7.2.0

### UI & Utilities

- `@expo/vector-icons`: ^14.1.0
- `react-native-toast-message`: ^2.2.1
- `react-native-vector-icons`: ^10.2.0
- `moment`: ^2.30.1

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

The application expects a MySQL database with the following tables:

- `users`: Student information
- `jobs`: Job postings
- `applications`: Job applications
- `notifications`: System notifications
- `user_tokens`: Device tokens for notifications

## Security Features

- Password-based authentication
- Token-based session management
- Input validation on all forms
- SQL injection prevention via parameterized queries
- Secure token storage and cleanup

## Error Handling

- Network error handling with user-friendly messages
- Form validation with toast notifications
- Graceful degradation for missing data
- Retry mechanisms for failed requests

## Future Enhancements

- [ ] Offline job browsing
- [ ] Advanced search filters
- [ ] Application status tracking
- [ ] Interview scheduling
- [ ] Resume upload functionality
- [ ] Company reviews and ratings
