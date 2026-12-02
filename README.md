# SmartView Cctv Solution

Full-stack CCTV company management and customer portal built with **React + Vite**, **Node.js + Express**, and **MySQL**.

## Company Details
- **Company Name:** SmartView Cctv Solution
- **CEO:** Mr. V.Vithursan
- **General Manager:** Mr. V.Jathursan
- **Address:** Chavakachcheri
- **Contact Number:** 078 8939 927
- **Gmail:** smartviewcctvsolution07@gmail.com

## Features
- **Public Portal:** Company overview, active announcements, CCTV packages catalog, and free site survey/quote request form.
- **Customer Dashboard (`/customer`):** Customer registration & login, view active company announcements, track CCTV installation statuses, request new installations, and submit/track support inquiries with Admin replies.
- **Admin Login & Dashboard (`/admin/login`, `/admin`):**
  - **Installations:** View details, add new, edit/update status & details, delete, search & filter.
  - **Announcements:** Create, view, edit/update, activate/hide, and delete announcements.
  - **CCTV Packages:** Add, view, edit/update, and delete packages.
  - **Inquiries & Customers:** View customer inquiries, update status & send replies, delete inquiries, and manage registered customers.

## Setup & Run Instructions

### 1. MySQL Database
Make sure MySQL Server (or XAMPP / MariaDB) is running on `localhost:3306`.
Update `backend/.env` if your MySQL username or password differs from `root` / empty password:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=smartview_cctv
```
You can also run `backend/schema.sql` manually in MySQL Workbench/phpMyAdmin, or let the backend auto-create the database, tables, and seed data when starting.

### 2. Backend
```bash
cd backend
npm install
npm run db:init
npm run dev
```
Backend runs at `http://localhost:5000`.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

## Default Login Credentials
- **Admin Login (`/admin/login`):** `smartviewcctvsolution07@gmail.com` / `Admin@123`
- **Demo Customer (`/customer/login`):** `customer@smartview.lk` / `Customer@123`
