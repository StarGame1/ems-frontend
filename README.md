# EMS Frontend

This is the frontend application for the Energy Management System built with Next.js.

## Startup

- Local (Development):
  - Install dependencies: `npm install`
  - Run development server: `npm run dev`
  - Access at: http://localhost:3000
- Production:
  - Build: `npm run build`
  - Start: `npm start`

## Main Features

### Authentication

- **Login** - User authentication with JWT
- **Register** - New user registration

### User Management (Admin only)

- View all users
- Create, update, and delete users

### Device Management

- **Admin**: View, create, update, delete all devices
- **Admin**: Assign/unassign devices to users
- **Client**: View assigned devices only

## API Endpoints

The frontend consumes the following backend endpoints:

**Base URL**: `http://localhost:8080/api`

### Auth

- `POST /auth/login` - User login
- `POST /auth/register` - User registration

### Users

- `GET /users` - Get all users
- `GET /users/{id}` - Get user by ID
- `GET /users/username/{username}` - Get user by username
- `POST /users` - Create new user
- `PUT /users/{id}` - Update user
- `DELETE /users/{id}` - Delete user

### Devices

- `GET /devices` - Get all devices
- `GET /devices/{id}` - Get device by ID
- `GET /devices/user/{userId}` - Get devices by user
- `POST /devices` - Create new device
- `PUT /devices/{id}` - Update device
- `DELETE /devices/{id}` - Delete device
- `PUT /devices/{deviceId}/assign/{userId}` - Assign device to user
- `PUT /devices/{deviceId}/unassign` - Unassign device

## Technologies

- **Next.js 16** - React framework
- **React 19** - UI library
- **Tailwind CSS** - Styling
- **Context API** - State management

## Quick Test

1. Make sure the backend is running on port 8080
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000 in your browser
5. Register a new user or login with existing credentials
