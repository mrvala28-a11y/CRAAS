# Admin Panel - Full Stack Application

A complete full-stack admin panel with React, Node.js, Express, MongoDB, and Socket.io.

## Features

- JWT Authentication
- Real-time notifications with Socket.io
- User management
- Activity logging
- Responsive sidebar and topbar layout
- Modern UI with Tailwind CSS
- 12+ pages: Dashboard, Users, Profile, Notifications, Settings, etc.

## Tech Stack

### Frontend
- React 19 + Vite
- Tailwind CSS
- React Router DOM
- Axios
- Socket.io-client
- React Icons

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Socket.io

## Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)

## Setup Instructions

### 1. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/admin_panel
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
```

Start the server:

```bash
npm start
```

The server will seed default admin credentials:
- Email: admin@gmail.com
- Password: admin@123

### 2. Frontend Setup

```bash
cd admin
npm install
```

Create a `.env` file in the `admin` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Start the development server:

```bash
npm run dev
```

The app will run at http://localhost:5173

## Project Structure

### Frontend (admin/src/)
```
├── components/       # Reusable components
│   ├── Sidebar.jsx
│   ├── Topbar.jsx
│   └── Toast.jsx
├── contexts/         # React contexts
│   └── AuthContext.jsx
├── layouts/          # Layout components
│   └── Layout.jsx
├── pages/            # Page components
│   ├── Dashboard.jsx
│   ├── ManageUsers.jsx
│   ├── Profile.jsx
│   ├── Notifications.jsx
│   ├── Settings.jsx
│   ├── ActivityLogs.jsx
│   ├── Reports.jsx
│   ├── Analytics.jsx
│   ├── UserDetails.jsx
│   ├── EditProfile.jsx
│   ├── ChangePassword.jsx
│   ├── Help.jsx
│   └── Login.jsx
├── routes/           # Route definitions
│   └── AppRoutes.jsx
├── services/         # API services
│   └── api.js
└── App.jsx
```

### Backend (server/)
```
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── notificationController.js
│   └── activityController.js
├── middleware/
│   └── auth.js
├── models/
│   ├── User.js
│   ├── Notification.js
│   └── ActivityLog.js
├── routes/
│   ├── auth.js
│   ├── users.js
│   ├── notifications.js
│   └── activities.js
├── sockets/
│   └── handler.js
└── index.js
```

## API Endpoints

### Authentication
- POST /api/auth/login - Login
- POST /api/auth/logout - Logout
- GET /api/auth/me - Get current user
- PUT /api/auth/profile - Update profile
- PUT /api/auth/password - Change password

### Users
- GET /api/users - Get all users
- GET /api/users/:id - Get user by ID
- POST /api/users - Create user
- PUT /api/users/:id - Update user
- DELETE /api/users/:id - Delete user
- PATCH /api/users/:id/toggle-status - Toggle user status

### Notifications
- GET /api/notifications - Get notifications
- PUT /api/notifications/:id/read - Mark as read
- PUT /api/notifications/mark-all-read - Mark all as read

### Activities
- GET /api/activities - Get activity logs
- GET /api/activities/dashboard - Get dashboard stats

## Pages

1. **Dashboard** - Overview with stats and recent activity
2. **Manage Users** - CRUD operations for users
3. **Profile** - View user profile
4. **Edit Profile** - Update profile information
5. **Notifications** - View and manage notifications
6. **Settings** - App preferences
7. **Change Password** - Security settings
8. **Activity Logs** - View all activity logs
9. **Reports** - Generate and download reports
10. **Analytics** - Detailed analytics and charts
11. **User Details** - View individual user details
12. **Help/Support** - FAQ and contact form

## License

MIT
