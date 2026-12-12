# Campus Maintenance Tracker

A web-based campus maintenance management system developed using Python Flask, MySQL, HTML, CSS and JavaScript.

## Project Overview

Campus Maintenance Tracker helps users report maintenance issues on campus and manage requests through a web-based dashboard.

## Features

- Submit new maintenance requests.
- View all maintenance requests.
- Filter requests by status.
- Update maintenance request status.
- Display total maintenance requests.
- View Open, In Progress and Resolved request counts.
- Responsive dashboard interface.
- MySQL database integration.

## Technologies Used

- Python
- Flask
- MySQL
- HTML5
- CSS3
- JavaScript

## Project Structure

```text
Campus-Maintenance-Tracker/
│
├── app.py
├── schema.sql
├── requirements.txt
├── .gitignore
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
└── postman/
    └── globals/
        └── workspace.globals.yaml
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/kavya-niharika/Campus-Maintenance-Tracker.git
```

### 2. Open the Project Folder

```bash
cd Campus-Maintenance-Tracker
```

### 3. Create a Virtual Environment

```bash
python3 -m venv venv
```

### 4. Activate the Virtual Environment

```bash
source venv/bin/activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Configure MySQL

- Open MySQL Workbench.
- Execute the `schema.sql` file.
- Configure database credentials in the `.env` file.

### 7. Run the Application

```bash
python app.py
```

### 8. Open the Dashboard

http://127.0.0.1:5000

## Database

**Database Name:** campus_maintenance

**Table Name:** maintenance_requests

## Developer

Campus Maintenance Tracker Project
