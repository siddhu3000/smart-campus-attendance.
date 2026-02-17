Smart Campus QR Attendance System
A full-stack, real-time attendance management system that replaces manual registers with dynamic QR codes. Built with a focus on role-based security and live data synchronization.

🚀 Features
Role-Based Access: Separate dashboards for Teachers and Students with protected routing.

Dynamic QR Generation: Teachers generate unique, session-based QR codes that prevent stale data.

Live Attendance Monitoring: A real-time dashboard for teachers that polls the MySQL database and updates the student list every 5 seconds.

Mobile-Friendly Scanner: Integrated camera functionality for students to mark attendance via browser-based scanning.

Data Portability: Export live attendance records to CSV/Excel format for offline reporting.

Secure Authentication: Password hashing with Bcrypt and session persistence using LocalStorage.

🛠️ Tech Stack
Frontend: React.js, Axios, React Router, ZXing (QR Scanner), QRCode.react

Backend: Node.js, Express.js

Database: MySQL (Relational schema for Users and Attendance logs)

Security: Bcrypt.js, CORS

📋 Database Schema
The system utilizes two primary tables in a relational structure:

Users: Stores credentials, names, and roles (student or teacher).

Attendance: Logs student emails linked to specific session_ids with automatic timestamps.

🔧 Installation & Setup
Clone the Repository:

Bash
git clone https://github.com/siddhu3000/smart-campus-attendance.git
cd smart-campus-attendance
Setup Backend:

Navigate to the server directory.

Install dependencies: npm install.

Configure your MySQL credentials in server.js.

Run the server: node server.js.

Setup Frontend:

Navigate to the root directory.

Install dependencies: npm install.

Start the React app: npm start.
