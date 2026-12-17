# DoseNest – Medicine Reminder Application

## 1. Project Description

DoseNest is a Medicine Reminder Application developed using the MERN Stack (MongoDB, Express.js, React.js, and Node.js).

The application helps users manage their daily medication schedules, track medicine status, and monitor their daily progress. Users can register, log in, add medicines, update schedules, and mark medicines as taken.

The dashboard automatically identifies medicines as Upcoming, Due Now, Missed, or Taken based on their scheduled date and time.

## 2. Features

- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Protected medicine management APIs.
- Add new medicines.
- View today's medicine schedule.
- Edit medicine details.
- Delete medicines.
- Mark medicines as Taken.
- Automatic reminder status calculation.
- Upcoming, Due Now, Missed, and Taken labels.
- Medicine history.
- Daily progress summary.
- Search medicines by name or dosage.
- Filter medicines by status.
- Sort medicines by scheduled time.
- Automatic dashboard refresh.

## 3. Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- React Router
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- dotenv
- CORS

### Development Tools
- Visual Studio Code
- Postman
- Git
- GitHub

## 4. Project Structure

```text
DoseNest/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── .gitignore
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 5. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd DoseNest
```

### Step 2: Backend Setup

Navigate to the server folder:

```bash
cd server
npm install
```

Create a `.env` file inside the server folder.

Add the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### Step 3: Frontend Setup

Open another terminal and navigate to the client folder:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder.

Add:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## 6. Environment Variables

### Backend

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret key used for JWT authentication |
| CLIENT_URL | Frontend application URL |

### Frontend

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

Do not upload actual `.env` files or secret credentials to GitHub.

## 7. API Endpoints

All medicine endpoints require JWT authentication.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate an existing user |

### Medicine APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/medicines` | Add a medicine |
| GET | `/api/medicines` | Get all medicines |
| GET | `/api/medicines/today` | Get today's medicines |
| GET | `/api/medicines/summary` | Get daily progress summary |
| GET | `/api/medicines/history` | Get medicine history |
| GET | `/api/medicines/:id` | Get a medicine by ID |
| PUT | `/api/medicines/:id` | Update a medicine |
| PATCH | `/api/medicines/:id/taken` | Mark a medicine as taken |
| DELETE | `/api/medicines/:id` | Delete a medicine |

## 8. Reminder Status Logic

DoseNest automatically calculates medicine reminder statuses.

| Status | Condition |
|---|---|
| Upcoming | Scheduled time is in the future |
| Due Now | Scheduled time has arrived |
| Missed | Scheduled time has passed and medicine is still pending |
| Taken | User has marked the medicine as taken |

The dashboard refreshes automatically to update reminder statuses.

## 9. Test Login Credentials

A sample account can be used to test the application.

- Email: Add your test account email.
- Password: Add your test account password.

Use only a dedicated sample account. Do not publish personal credentials.

## 10. Screenshots

The following screenshots demonstrate the application's functionality.

## Screenshots

### Login Page
![Login](Screenshorts/Login.png)

### Dashboard
![Dashboard](Screenshorts/Dashboard.png)

### Add Medicine
![Add Medicine](Screenshorts/Add.png)

### Edit Medicine
![Edit Medicine](Screenshorts/Edit.png)

### Medicine History
![History](Screenshorts/History.png)

## 11. AI Usage Documentation

AI tools were used to assist with development, debugging, and improving the application.

### Task 1: Reminder Status Logic

**Prompt:**

"Review the medicine reminder status logic and help implement Upcoming, Due Now, and Missed statuses based on the medicine's scheduled date and time."

**Verification and Corrections:**

The generated logic was reviewed and tested with medicines scheduled in the future, at the current time, and in the past. A five-minute grace period was identified and removed to match the project requirements.

### Task 2: Frontend and Backend Integration

**Prompt:**

"Help configure the React frontend to communicate with the Express backend using an environment variable for the API URL."

**Verification and Corrections:**

The API configuration was checked across the frontend service and page files. The application was tested locally to verify that medicine and authentication requests worked correctly.

### Task 3: Authentication and Security

**Prompt:**

"Review the JWT authentication middleware and protected medicine APIs to ensure that users can access only their own medicine records."

**Verification and Corrections:**

The authentication flow and protected routes were reviewed. Separate user accounts were tested to verify that one user could not access another user's medicines.

## Live Demo

- **Frontend:** https://dose-nest.vercel.app
- **Backend:** https://dosenest-backend.onrender.com
- **GitHub Repository:** https://github.com/Monicababu21/DoseNest

## Conclusion

DoseNest provides a simple way to organize daily medication schedules and monitor medicine-taking progress. It combines React, Node.js, Express.js, and MongoDB to provide a secure and user-friendly medicine reminder application.