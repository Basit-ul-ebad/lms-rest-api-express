# School Management System REST API 🎓

A complete, robust, and RESTful Backend API designed for managing a School/Learning Management System. This project adheres strictly to modular architecture patterns, secure authentication mechanisms, and proper database validations.

*This project was developed as a Mid-Project submission for the Advanced Web Development Course.*

## 👥 Group Information
*Please replace this section with your group details:*
- **Project Title:** School Management System Backend
- **Member 1: Basit Ul Ebad Qureshi (FA23-BSE-026)
- **Member 2: Ayeshanoor(FA23-BSE-025)

---

## 🛠️ Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JSON Web Tokens (JWT) & bcrypt

## ✨ Features
1. **Modular Architecture:** Clean separation of concerns strictly utilizing the standard MVC (Model, View, Controller) pattern using Routes, Controllers, Models, and Custom Middleware.
2. **Secure Authentication & Authorization:** Features robust JWT-based login, heavily salted password hashing via `bcrypt`, and strict role-based access control (`admin`, `teacher`, `student`, `staff`).
3. **Data Integrity & Validations:** Utilizes Mongoose schemas for complex field requirements, custom email formatting (Regex validation), enum locks, and object cross-referencing.
4. **Robust Error Handling:** A centralized custom error parser handles exceptions uniformly and provides predictable `success: false` API JSON status outputs alongside proper HTTP Status Codes (200, 201, 400, 401, 403, 500).

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/en/) installed on your local machine
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (or local MongoDB database)
- [Postman](https://www.postman.com/) for headless endpoint testing

### 2. Installation
Clone the repository, then navigate to the project directory and install the required dependencies:
```bash
git clone <your-repository-url>
cd lms-rest-api-express
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root of your project directory and add the following configuration variables:
```env
MONGO_URI=mongodb+srv://<your-username>:<your-password>@cluster0.xxxxx.mongodb.net/school-management?retryWrites=true&w=majority
PORT=5000
JWT_SECRET=supersecretkey_change_in_production
```

### 4. Run the Application
Start the Local Development Server utilizing `nodemon`:
```bash
npm run dev
```
*(The console should log: `Server running on port 5000` and `MongoDB Connected Successfully`)*

---

## 🌐 API Endpoint Modules

All endpoints are prefixed with `/api`. Most data modification endpoints require an active Bearer Token (`protect` middleware) and administrative roles (`authorize` middleware).

| Module | Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- | --- |
| **Auth** | `POST` | `/auth/register` | Register new user. | No |
| **Auth** | `POST` | `/auth/login` | Login and return JWT token. | No |
| **Classes** | `GET` | `/classes` | Retrieve all class profiles. | Yes |
| **Classes** | `POST` | `/classes` | Create a new class profile. | Yes (Admin) |
| **Students** | `GET` | `/students` | Get list of all enrolled students. | Yes |
| **Students** | `POST` | `/students` | Enroll a new student to a class. | Yes (Admin) |
| **Attendance**| `GET` | `/attendance` | Get attendance records. | Yes |
| **Attendance**| `POST` | `/attendance` | Mark session attendance. | Yes (Teacher/Admin)|
| **Homework** | `GET` | `/homework` | View all homework tasks. | Yes |
| **Homework** | `POST` | `/homework` | Assign a new homework task. | Yes (Teacher/Admin)|
| **Quizzes** | `GET` | `/quizzes` | Fetch assigned quizzes. | Yes |
| **Quizzes** | `POST` | `/quizzes` | Create a new quiz for a class. | Yes (Teacher/Admin)|
| **Notices** | `GET` | `/announcement`| View published announcements. | Yes |
| **Notices** | `POST` | `/announcement`| Publish a new school announcement. | Yes (Teacher/Admin)|

---

## 📝 License
This project was developed for educational purposes. Feel free to fork and utilize as a boilerplate for your next Express REST API.

## Connect

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Basit_Ul_Ebad-blue?style=flat&logo=linkedin)](https://www.linkedin.com/in/basit-ul-ebad-qureshi-10a62a293/)
[![Email](https://img.shields.io/badge/Email-basit.ul.ibad@gmail.com-red?style=flat&logo=gmail)](mailto:basit.ul.ibad@gmail.com)
[![Phone](https://img.shields.io/badge/Phone-%2B92_333_3874758-green?style=flat&logo=whatsapp)](tel:+923333874758)
