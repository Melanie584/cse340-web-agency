
# Sketch & Code

## Project Description

Sketch & Code is a full-stack web development agency and client management portal created for my CSE 340 Web Backend Development final project.

The application allows clients to browse services, submit project requests, and track their project progress. Administrators can manage users, services, and projects, while developers can manage their assigned projects.

## Technologies Used

- Node.js
- Express
- EJS
- PostgreSQL
- HTML and CSS
- bcrypt
- Express Session
- Render

## User Roles

### Client
- Browse available services.
- Submit project requests.
- View, edit, and delete submitted project requests.
- View project status and history.

### Developer
- View assigned projects.
- Update project status.
- Add project progress notes.

### Administrator
- View agency statistics.
- Manage users and their roles.
- Create, read, update, and delete services.
- Manage project requests.
- Assign developers to projects.
- Update project statuses.

## Test Accounts

| Role | Email |
| --- | --- |
| Client | registrationtest@example.com |
| Developer | developer@example.com |
| Administrator | admintest@example.com |

## Database Design

The application uses a relational PostgreSQL database to manage users, services, project requests, project history, and sessions.

### Entity Relationship Diagram (ERD)

![Database ERD](./erd.png)

## Application Architecture

The application follows the MVC design pattern to separate database operations, application logic, and user interfaces.

- Models handle database operations.
- Views display information using EJS templates.
- Controllers handle requests and application logic.
- Routes direct requests to the appropriate controllers.
- Middleware handles authentication, authorization, security, and errors.

## Security

- Password hashing using bcrypt.
- Session-based authentication.
- Role-based authorization.
- Parameterized SQL queries.
- Server-side validation and input sanitization.
- Request origin verification.
- Environment variables for sensitive information.
- Custom error pages.

## Known Limitations

- Clients can only edit or delete projects while they are in the submitted stage.
- The application does not currently support online payments.
- The application does not currently send automated email notifications.

