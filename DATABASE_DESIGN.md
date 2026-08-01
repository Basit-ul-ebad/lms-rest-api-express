# 🎓 School Management System - Database Design Document

**Course:** Advanced Web Application Development (6th Semester)  
**Project Title:** Learning Management System (LMS) REST API  
**Group Members:**
- **Basit Ul Ebad Qureshi** (FA23-BSE-026)
- **Ayeshanoor** (FA23-BSE-025)

---

This document provides a comprehensive database design for the School Management System (LMS) backend. The system uses **MongoDB** as the database and **Mongoose ODM** for schema definition, validation, and object modeling in Node.js.

---

## 📊 1. Visual Database Schema Diagram

Below is the visual database schema diagram representing the collections, fields, data types, and relationships.

### 🖼️ High-Fidelity Schema Diagram
If your Markdown viewer does not render Mermaid diagrams, you can open the generated image file [lms_database_schema.png](file:///e:/6th%20sem/Adanced%20Web/lms-rest-api-express/lms_database_schema.png) directly in your project root or view it below:

![LMS Database Schema Diagram](lms_database_schema.png)

---

### 🧬 Logical ER Diagram (Mermaid)
Below is the structural entity-relationship model detailing primary/foreign keys and fields:

```mermaid
erDiagram
    User ||--o| Student : "has profile (1:1)"
    User ||--o{ Class : "teaches (1:N)"
    Class ||--o{ Student : "enrolls (1:N)"
    User ||--o{ Announcement : "publishes (1:N)"
    
    Class ||--o{ Attendance : "tracks (1:N)"
    Student ||--o{ Attendance-Record : "recorded in"
    
    Class ||--o{ Homework : "assigned to (1:N)"
    User ||--o{ Homework : "creates (1:N)"
    Student ||--o{ Homework-Submission : "submits"
    
    Class ||--o{ Quiz : "assigned to (1:N)"
    User ||--o{ Quiz : "creates (1:N)"
    Student ||--o{ Quiz-Result : "attempts"

    USER {
        ObjectId _id PK
        string name "Required, Trimmed"
        string email "Required, Unique, Regex Validation"
        string password "Required, Hashed via Bcrypt"
        string role "Enum: admin, teacher, student, staff"
        date createdAt
        date updatedAt
    }

    STUDENT {
        ObjectId _id PK
        ObjectId user FK "Ref: User, Unique (1:1)"
        ObjectId classId FK "Ref: Class, Required"
        string rollNumber "Required, Trimmed"
        string parentContact "Optional"
        date createdAt
        date updatedAt
    }

    CLASS {
        ObjectId _id PK
        string name "Required, e.g., '10th Grade'"
        string section "Required, e.g., 'A'"
        ObjectId teacher FK "Ref: User (Role: teacher)"
        date createdAt
        date updatedAt
    }

    ATTENDANCE {
        ObjectId _id PK
        ObjectId classId FK "Ref: Class, Required"
        date date "Required"
        array records "Array of Embedded Records"
        date createdAt
        date updatedAt
    }

    Attendance-Record {
        ObjectId studentId FK "Ref: Student, Required"
        string status "Enum: present, absent, late"
    }

    HOMEWORK {
        ObjectId _id PK
        string title "Required, Trimmed"
        string description "Required"
        ObjectId classId FK "Ref: Class, Required"
        ObjectId teacherId FK "Ref: User, Required"
        date dueDate "Required"
        array submissions "Array of Embedded Submissions"
        date createdAt
        date updatedAt
    }

    Homework-Submission {
        ObjectId studentId FK "Ref: Student, Required"
        string content "Required (Text/Link)"
        date submittedAt "Default: Date.now"
    }

    QUIZ {
        ObjectId _id PK
        string title "Required, Trimmed"
        ObjectId classId FK "Ref: Class, Required"
        ObjectId teacherId FK "Ref: User, Required"
        number totalMarks "Required"
        date date "Required"
        array results "Array of Embedded Results"
        date createdAt
        date updatedAt
    }

    Quiz-Result {
        ObjectId studentId FK "Ref: Student, Required"
        number score "Required"
    }

    ANNOUNCEMENT {
        ObjectId _id PK
        string title "Required, Trimmed"
        string content "Required"
        ObjectId author FK "Ref: User, Required"
        string targetAudience "Enum: all, students, teachers, staff"
        date createdAt
        date updatedAt
    }
```

---

## 🔐 2. Role-Based Access Control (RBAC) & Database Access Permissions

The following matrix details how database roles correspond to specific collection access rights:

| Collection | Admin Access | Teacher Access | Student Access | Staff Access |
|---|---|---|---|---|
| **User** | Full CRUD (Create/Read/Update/Delete) | Read (Self, Students) | Read (Self) | Read (Self) |
| **Student** | Full CRUD | Read (All), Update (Details) | Read (Self Profile) | Read (All) |
| **Class** | Full CRUD | Read (Self Classes), Update (Limited) | Read (Self Class) | Read (All) |
| **Attendance** | Full CRUD | Full CRUD (Mark/Read/Edit) | Read (Self Records) | Read (All) |
| **Homework** | Full CRUD | Full CRUD (Create/Grade/Edit) | Read (Tasks), Create (Submission) | Read (All) |
| **Quiz** | Full CRUD | Full CRUD (Create/Grade/Edit) | Read (Tasks), Read (Self Result) | Read (All) |
| **Announcement**| Full CRUD | Full CRUD (Create/Edit) | Read (Targeted Announcements) | Read (Targeted) |

---

## 🛠️ 3. Mongoose Schema Definitions

The Mongoose schemas defined below enforce data types, validations, default values, references, and timestamps.

### 👤 3.1 User Collection
Represents the credentials and roles of all users in the system (Admins, Teachers, Students, Staff).

* **Model File:** `models/User.js`
* **Features:** Password hashing using `bcrypt` pre-save, validation for emails via regex.

```javascript
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = mongoose.Schema(
    {
        name: { 
            type: String, 
            required: [true, "Name is required"],
            trim: true
        },
        email: { 
            type: String, 
            required: [true, "Email is required"], 
            unique: true,
            trim: true,
            match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Please add a valid email format']
        },
        password: { 
            type: String, 
            required: [true, "Password is required"] 
        },
        role: {
            type: String,
            enum: ["admin", "teacher", "student", "staff"],
            required: true,
            default: "student",
        },
    },
    { timestamps: true }
);

// Pre-save middleware to hash passwords
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
```

### 🎓 3.2 Student Collection
Stores profile details of students. Links directly to a credential record in the `User` collection.

* **Model File:** `models/Student.js`
* **Index:** Unique index on the `user` field to enforce 1-to-1 relationship.

```javascript
const mongoose = require("mongoose");

const studentSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
            unique: true,
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Class",
            required: [true, "Class assignment is required"],
        },
        rollNumber: { 
            type: String, 
            required: [true, "Roll number is required"],
            trim: true 
        },
        parentContact: { 
            type: String,
            trim: true 
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
```

### 🏫 3.3 Class Collection
Defines academic classes and sections. References a User of role `teacher`.

* **Model File:** `models/Class.js`

```javascript
const mongoose = require("mongoose");

const classSchema = mongoose.Schema(
    {
        name: { 
            type: String, 
            required: [true, "Class name is required"], // e.g., "10th Grade"
            trim: true
        }, 
        section: { 
            type: String, 
            required: [true, "Section is required"], // e.g., "A", "B"
            trim: true
        }, 
        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // Referenced user must be role: "teacher"
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Class", classSchema);
```

### 📅 3.4 Attendance Collection
Maintains class attendance logs. Embedded schema is used for individual student marks on specific days.

* **Model File:** `models/Attendance.js`

```javascript
const mongoose = require("mongoose");

const attendanceSchema = mongoose.Schema(
    {
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Class",
            required: true,
        },
        date: { 
            type: Date, 
            required: true 
        },
        records: [
            {
                studentId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Student",
                    required: true,
                },
                status: {
                    type: String,
                    enum: ["present", "absent", "late"],
                    required: true,
                },
            },
        ],
    },
    { timestamps: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
```

### 📝 3.5 Homework Collection
Stores details of assignments. Submissions from students are stored as an embedded array to ensure high locality.

* **Model File:** `models/Homework.js`

```javascript
const mongoose = require("mongoose");

const homeworkSchema = mongoose.Schema(
    {
        title: { 
            type: String, 
            required: [true, "Title is required"],
            trim: true
        },
        description: { 
            type: String, 
            required: [true, "Description is required"] 
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Class",
            required: true,
        },
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        dueDate: { 
            type: Date, 
            required: [true, "Due date is required"] 
        },
        submissions: [
            {
                studentId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Student",
                    required: true,
                },
                content: { 
                    type: String, 
                    required: true 
                },
                submittedAt: { 
                    type: Date, 
                    default: Date.now 
                }
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("Homework", homeworkSchema);
```

### ✍️ 3.6 Quiz Collection
Holds details of class evaluations and quizzes. Student scores are embedded directly.

* **Model File:** `models/Quiz.js`

```javascript
const mongoose = require("mongoose");

const quizSchema = mongoose.Schema(
    {
        title: { 
            type: String, 
            required: [true, "Title is required"],
            trim: true 
        },
        classId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Class",
            required: true,
        },
        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        totalMarks: { 
            type: Number, 
            required: [true, "Total marks are required"] 
        },
        date: { 
            type: Date, 
            required: true 
        },
        results: [
            {
                studentId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Student",
                    required: true
                },
                score: { 
                    type: Number, 
                    required: true 
                },
            },
        ],
    },
    { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);
```

### 📢 3.7 Announcement Collection
Broadcasting announcements from administrators and teachers to target audiences.

* **Model File:** `models/Announcement.js`

```javascript
const mongoose = require("mongoose");

const announcementSchema = mongoose.Schema(
    {
        title: { 
            type: String, 
            required: [true, "Title is required"],
            trim: true 
        },
        content: { 
            type: String, 
            required: [true, "Content is required"] 
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        targetAudience: {
            type: String,
            enum: ["all", "students", "teachers", "staff"],
            default: "all",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Announcement", announcementSchema);
```

---

## 🔍 4. Key Queries and Aggregations

Here is a list of operational CRUD queries and advanced analytical aggregations used in the REST API.

### 📥 4.1 Standard Queries

#### A. User Login Verification
Locates a user by email to verify their password.
```javascript
// Mongoose
const user = await User.findOne({ email });
```

#### B. Fetch Students with Profile and Class details
Populates references to user credentials and classroom details.
```javascript
// Mongoose
const students = await Student.find()
    .populate("user", "name email")
    .populate("classId", "name section");
```

#### C. Fetch Announcements for Target Audience
Filter notices that match either the user's specific role or "all".
```javascript
// Mongoose
const role = req.user.role; // e.g., 'student'
const announcements = await Announcement.find({
    targetAudience: { $in: ["all", role] }
}).sort({ createdAt: -1 });
```

---

### 📊 4.2 Advanced Aggregate Queries

#### Aggregation 1: Student Attendance Percentage Report
**Purpose:** Calculates the overall attendance stats (total sessions, present/absent/late counts, and attendance percentage) for a single student across all logged days.

```javascript
// Mongoose / MongoDB Aggregation
const studentId = mongoose.Types.ObjectId(req.params.studentId);

const report = await Attendance.aggregate([
  // 1. Unwind the records array containing individual student details
  { $unwind: "$records" },
  
  // 2. Match records pertaining to the target student
  { $match: { "records.studentId": studentId } },
  
  // 3. Group by student ID to calculate aggregations
  {
    $group: {
      _id: "$records.studentId",
      totalSessions: { $sum: 1 },
      presentCount: {
        $sum: { $cond: [{ $eq: ["$records.status", "present"] }, 1, 0] }
      },
      absentCount: {
        $sum: { $cond: [{ $eq: ["$records.status", "absent"] }, 1, 0] }
      },
      lateCount: {
        $sum: { $cond: [{ $eq: ["$records.status", "late"] }, 1, 0] }
      }
    }
  },
  
  // 4. Project and calculate final percentage
  {
    $project: {
      _id: 1,
      totalSessions: 1,
      presentCount: 1,
      absentCount: 1,
      lateCount: 1,
      attendancePercentage: {
        $multiply: [
          { $divide: ["$presentCount", "$totalSessions"] },
          100
        ]
      }
    }
  }
]);
```

#### Aggregation 2: Quiz Class-Wide Grade Averages & Benchmarking
**Purpose:** Groups scores of a specific quiz to determine the class-wide average score, highest score, and lowest score.

```javascript
// Mongoose / MongoDB Aggregation
const quizId = mongoose.Types.ObjectId(req.params.quizId);

const stats = await Quiz.aggregate([
  // 1. Target the specific quiz
  { $match: { _id: quizId } },
  
  // 2. Unwind the scores list
  { $unwind: "$results" },
  
  // 3. Group by Quiz ID and calculate metrics
  {
    $group: {
      _id: "$_id",
      quizTitle: { $first: "$title" },
      totalMarks: { $first: "$totalMarks" },
      totalSubmissions: { $sum: 1 },
      averageScore: { $avg: "$results.score" },
      highestScore: { $max: "$results.score" },
      lowestScore: { $min: "$results.score" }
    }
  }
]);
```

#### Aggregation 3: Homework Submission Rate
**Purpose:** Calculates the submission rate for an assignment by checking how many students in the target class have submitted the homework vs. the total number of students enrolled in that class.

```javascript
// Mongoose / MongoDB Aggregation
const homeworkId = mongoose.Types.ObjectId(req.params.homeworkId);

const submissionRate = await Homework.aggregate([
  // 1. Target the specific homework
  { $match: { _id: homeworkId } },
  
  // 2. Lookup all students belonging to the same class
  {
    $lookup: {
      from: "students",
      localField: "classId",
      foreignField: "classId",
      as: "enrolledStudents"
    }
  },
  
  // 3. Project numbers and compute percentage dynamically
  {
    $project: {
      title: 1,
      classId: 1,
      totalEnrolled: { $size: "$enrolledStudents" },
      totalSubmissions: { $size: "$submissions" }
    }
  },
  {
    $addFields: {
      submissionPercentage: {
        $cond: [
          { $gt: ["$totalEnrolled", 0] },
          { $multiply: [{ $divide: ["$totalSubmissions", "$totalEnrolled"] }, 100] },
          0
        ]
      }
    }
  }
]);
```

#### Aggregation 4: Teacher Workload & Activity Overview
**Purpose:** Provides an administrative overview summarizing teachers, the count of classrooms they run, and how many quizzes/assignments they have published.

```javascript
// Mongoose / MongoDB Aggregation
const teacherSummary = await User.aggregate([
  // 1. Filter for users with role "teacher"
  { $match: { role: "teacher" } },
  
  // 2. Fetch classes taught by each teacher
  {
    $lookup: {
      from: "classes",
      localField: "_id",
      foreignField: "teacher",
      as: "classesTaught"
    }
  },
  
  // 3. Fetch quizzes created by each teacher
  {
    $lookup: {
      from: "quizzes",
      localField: "_id",
      foreignField: "teacherId",
      as: "quizzesCreated"
    }
  },
  
  // 4. Fetch homework assignments created by each teacher
  {
    $lookup: {
      from: "homeworks",
      localField: "_id",
      foreignField: "teacherId",
      as: "homeworksCreated"
    }
  },
  
  // 5. Output concise count details
  {
    $project: {
      name: 1,
      email: 1,
      totalClasses: { $size: "$classesTaught" },
      totalQuizzes: { $size: "$quizzesCreated" },
      totalHomeworks: { $size: "$homeworksCreated" }
    }
  }
]);
```
