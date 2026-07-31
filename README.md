# TechNova HRMS (Employee Management System)

A full-stack, enterprise-grade Human Resource Management System (HRMS) built with React (Vite) and Spring Boot. This application provides a comprehensive suite of tools for managing employees, performance reviews, training programs, attendance, payroll, and more.

## ✨ Features

- **Employee Directory & Profiles:** Complete employee records with personal, professional, and banking details.
- **Performance Management:** Track employee reviews, manager ratings, self-ratings, and generate performance reports.
- **Training & Development:** Manage corporate training programs, enrollments, and track completion statuses.
- **Holiday & Leave Management:** Manage national and optional holidays, leave requests, and approval workflows.
- **Activity & Audit Logs:** Track system activities like logins, data creation, and deletion with detailed timestamps.
- **Comprehensive Reporting:** Export data to CSV for Bank Transfers, Headcounts, Payroll, Audits, Training, and Performance.
- **Secure Authentication:** JWT-based stateless authentication with Role-Based Access Control (Admin/Manager/Employee).
- **Modern UI:** Built with React, Tailwind CSS, and Framer Motion for a responsive, animated, and luxury user experience.

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS, Framer Motion (animations)
- **Icons:** Lucide React
- **Routing:** React Router v6
- **State Management:** Zustand
- **HTTP Client:** Axios (with interceptors for JWT)

### Backend
- **Framework:** Spring Boot 3.2.5 (Java 17)
- **Database:** H2 (In-memory/File-based) & MySQL support
- **Security:** Spring Security + JWT
- **ORM:** Spring Data JPA (Hibernate)
- **API Documentation:** RESTful Architecture

## 🚀 Getting Started (Local Development)

### Prerequisites
- Node.js (v18+)
- Java 17+
- Maven

### 1. Run the Backend (Spring Boot)
The backend uses an embedded H2 database by default. It includes a `DataSeeder` that automatically populates the database with 50+ employees and sample data on the first run.

```bash
cd backend
./mvnw spring-boot:run
```
*The backend runs on `http://localhost:8080`*

### 2. Run the Frontend (React/Vite)
```bash
cd frontend
npm install
npm run dev
```
*The frontend runs on `http://localhost:5174` (or port specified in terminal)*

## 🔐 Default Login Credentials
The database seeder automatically creates an Admin account you can use to log in:
- **Email:** `admin@technova.com`
- **Password:** `Admin@123`

## 📦 Deployment

### Frontend (Vercel)
1. Import this repository into Vercel.
2. Vercel will automatically detect it as a Vite project.
3. Set the Root Directory to `frontend`.
4. Deploy!

## 📄 License
This project is licensed under the MIT License.
