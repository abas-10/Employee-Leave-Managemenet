# Employee Leave Management System Backend

A Spring Boot and PostgreSQL backend built with the same layered style as the supplied pharmacy backend:

`Controller → Service → Repository → PostgreSQL`

## Main modules

- Authentication with JWT
- Users
- Departments
- Employees
- Leave Types
- Leave Requests
- Approve or reject leave requests
- Dashboard summary
- Validation and centralized error responses

## Technology

- Java 17
- Spring Boot 3.4.7
- Maven Wrapper
- Spring Web
- Spring Data JPA and Hibernate
- Spring Security
- JWT
- PostgreSQL
- Lombok

## Project structure

```text
src/main/java/com/employeeleave
├── config
├── controller
├── dto
├── entity
├── exception
├── repository
├── security
└── service
```

## 1. Required software

Install:

1. JDK 17 or newer
2. PostgreSQL 14 or newer
3. pgAdmin 4, optional but recommended
4. IntelliJ IDEA, Eclipse, or VS Code
5. Postman, optional for API testing

Check Java:

```powershell
java -version
```

## 2. Create the PostgreSQL database

### pgAdmin method

1. Open pgAdmin.
2. Connect to PostgreSQL.
3. Right-click **Databases**.
4. Select **Create → Database**.
5. Enter `employee_leave_db`.
6. Click **Save**.

### SQL method

Run:

```sql
CREATE DATABASE employee_leave_db;
```

The same command is available in `database/create_database.sql`.

## 3. Configure the database connection

Open:

```text
src/main/resources/application.properties
```

The default settings are:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/employee_leave_db
spring.datasource.username=postgres
spring.datasource.password=postgres
server.port=8181
```

Change the password default in this line if your PostgreSQL password is different:

```properties
spring.datasource.password=${DB_PASSWORD:postgres}
```

For example, when your password is `1234`:

```properties
spring.datasource.password=${DB_PASSWORD:1234}
```

Do not change `ddl-auto=update`. Hibernate will create the tables automatically when the application starts.

## 4. Open and run the project

### Windows PowerShell

```powershell
cd "C:\path\to\employee-leave-management-backend"
.\mvnw.cmd clean package
.\mvnw.cmd spring-boot:run
```

### macOS or Linux

```bash
cd /path/to/employee-leave-management-backend
chmod +x mvnw
./mvnw clean package
./mvnw spring-boot:run
```

A successful startup includes a message similar to:

```text
Tomcat started on port 8181
Started EmployeeLeaveManagementApplication
```

Base URL:

```text
http://localhost:8181
```

## 5. Register the first admin

Request:

```http
POST http://localhost:8181/api/auth/register
Content-Type: application/json
```

Body:

```json
{
  "fullName": "System Administrator",
  "username": "admin",
  "password": "admin123",
  "role": "ROLE_ADMIN"
}
```

The response contains a JWT token.

## 6. Login

```http
POST http://localhost:8181/api/auth/login
Content-Type: application/json
```

```json
{
  "username": "admin",
  "password": "admin123"
}
```

Copy the returned token.

For every protected request, add this header:

```text
Authorization: Bearer YOUR_TOKEN
```

## 7. Recommended order for entering data

1. Register or login
2. Add departments
3. Add leave types
4. Add employees
5. Add leave requests
6. Approve or reject leave requests

## Main endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET/POST | `/api/users` | List or add users |
| GET/PUT/DELETE | `/api/users/{id}` | Manage one user |
| GET/POST | `/api/departments` | List or add departments |
| GET/PUT/DELETE | `/api/departments/{id}` | Manage one department |
| GET/POST | `/api/leave-types` | List or add leave types |
| GET/PUT/DELETE | `/api/leave-types/{id}` | Manage one leave type |
| GET/POST | `/api/employees` | List or add employees |
| GET/PUT/DELETE | `/api/employees/{id}` | Manage one employee |
| GET | `/api/employees/department/{departmentId}` | Employees by department |
| GET/POST | `/api/leave-requests` | List or add requests |
| GET/PUT/DELETE | `/api/leave-requests/{id}` | Manage one pending request |
| PUT | `/api/leave-requests/{id}/status` | Approve or reject |
| GET | `/api/leave-requests/status/{status}` | Filter by status |
| GET | `/api/leave-requests/employee/{employeeId}` | Requests by employee |
| GET | `/api/dashboard/summary` | Dashboard totals |

## Sample data bodies

### Add department

```json
{
  "departmentName": "Information Technology",
  "description": "Software and technical support"
}
```

### Add leave type

```json
{
  "leaveTypeName": "Annual Leave",
  "maximumDays": 30,
  "description": "Paid annual vacation",
  "isActive": true
}
```

### Add employee

```json
{
  "employeeCode": "EMP-001",
  "fullName": "Ali Hassan",
  "email": "ali@example.com",
  "phone": "+252610000000",
  "jobTitle": "Software Developer",
  "hireDate": "2026-01-10",
  "departmentId": 1,
  "isActive": true
}
```

### Add leave request

```json
{
  "employeeId": 1,
  "leaveTypeId": 1,
  "startDate": "2026-07-20",
  "endDate": "2026-07-24",
  "reason": "Family travel"
}
```

### Approve request

```json
{
  "status": "APPROVED",
  "adminComment": "Approved by management"
}
```

### Reject request

```json
{
  "status": "REJECTED",
  "adminComment": "The selected dates conflict with the work schedule"
}
```

## Optional sample data

After the application starts once, run:

```text
database/sample_data.sql
```

This inserts sample departments and leave types.

## Common errors

### Password authentication failed for user postgres

Your PostgreSQL password does not match `application.properties`. Set the correct value for `DB_PASSWORD` or update the default password in the properties file.

### Database employee_leave_db does not exist

Create the database first. Spring Boot creates tables, but it does not create the PostgreSQL database itself.

### Port 8181 already in use

Change:

```properties
server.port=${SERVER_PORT:8181}
```

to another port, for example `8080`.

### 401 Unauthorized

Login again and send the JWT token using:

```text
Authorization: Bearer YOUR_TOKEN
```

### Lombok errors in the IDE

Enable annotation processing in the IDE and install the Lombok plugin if the IDE requires it. Maven compilation already includes Lombok annotation processing.

## React connection

Use this API base URL in React:

```javascript
const API_BASE_URL = "http://localhost:8181/api";
```

For protected Axios requests:

```javascript
axios.get(`${API_BASE_URL}/employees`, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`
  }
});
```

The backend allows React/Vite applications running on `http://localhost:*`.
