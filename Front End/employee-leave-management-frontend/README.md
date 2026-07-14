# Employee Leave Management Frontend

A complete React 18 frontend for the Employee Leave Management Spring Boot backend.

## Technology

- React 18
- Vite
- React Router DOM 6
- Axios
- React Context API
- Responsive CSS
- Lucide React icons

## Backend expected

The frontend expects the backend at:

```text
http://localhost:8181/api
```

The URL can be changed through a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8181/api
```

## Run the frontend

1. Extract the project.
2. Open the folder that contains `package.json`.
3. Open the terminal in that folder.
4. Install dependencies:

```bash
npm install
```

5. Start the development server:

```bash
npm run dev
```

6. Open:

```text
http://localhost:5173
```

Keep the Spring Boot backend running on port `8181` while using the React application.

## Authentication flow

1. Register through `POST /api/auth/register` or sign in through `POST /api/auth/login`.
2. The backend returns a JWT token.
3. `AuthContext` stores the token and user in `localStorage`.
4. The Axios request interceptor attaches:

```http
Authorization: Bearer <token>
```

5. A `401` response clears the session and sends the user back to login.

Storage keys:

```text
elm_token
elm_user
```

## Pages

- Login
- Registration
- Dashboard
- Users
- Departments
- Employees
- Leave Types
- Leave Requests
- Access denied
- 404 page

Admin accounts can access all management pages. Standard users can access the dashboard and leave requests.

## API mapping

| Frontend module | Backend endpoint |
|---|---|
| Authentication | `/api/auth/login`, `/api/auth/register` |
| Users | `/api/users` |
| Departments | `/api/departments` |
| Employees | `/api/employees` |
| Leave Types | `/api/leave-types` |
| Leave Requests | `/api/leave-requests` |
| Dashboard | `/api/dashboard/summary` |

## Important backend behavior handled by the UI

- Department names must be unique.
- Employee codes and emails must be unique.
- An employee must belong to a valid department.
- Leave type maximum days are validated before submission.
- The backend prevents overlapping employee leave requests.
- Only pending leave requests can be edited or deleted.
- Only pending requests can be approved or rejected.
- Inactive leave types are not available for new requests.
- Backend validation messages are displayed to the user.

## Project structure

```text
src/
  components/
    auth/
    common/
    layout/
  context/
  hooks/
  pages/
    auth/
  services/
  styles/
  utils/
  App.jsx
  main.jsx
```

## Production build

```bash
npm run build
```

The generated production files will be written to `dist/`.
