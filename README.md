# Expense Tracker Application

A premium, modern, glassmorphic Expense Tracker application developed with an **HTML5/CSS3/JavaScript** frontend and a **Django (REST APIs)** backend. It stores data using **SQLite** with custom lightweight database connections in `db.py`.

---

## Folder Structure

```
ExpenseTracker/
│
├── Backend/
│   ├── __init__.py
│   ├── db.py          # SQLite connection and helper CRUD actions
│   ├── views.py       # 20 Function-Based REST API Views with CORS handling
│   ├── urls.py        # Django URL Routing
│   └── settings.py    # Django Settings
│
├── Frontend/
│   ├── index.html     # Landing page with dynamic welcome panel
│   ├── login.html     # Login form
│   ├── register.html  # Registration form
│   ├── dashboard.html # Financial summary & categories breakdown progress
│   ├── income.html    # Log and view income transactions
│   ├── expenses.html  # Log, view, and filter expense transactions
│   ├── categories.html# Configure category thresholds
│   ├── budget.html    # Set and view monthly budget plans with status pills
│   ├── style.css      # Premium dark-theme glassmorphism CSS
│   └── script.js      # Global JS file managing state, routing & Fetch API
│
├── db.sqlite3         # SQLite database file
└── manage.py          # Django root management script
```

---

## Tech Stack

*   **Frontend**: HTML5, CSS3 (Vanilla Glassmorphism), Javascript (ES6, Fetch API)
*   **Backend**: Django 6.x, Function-Based Views, REST APIs
*   **Database**: SQLite (via standard Python `sqlite3`)

---

## Installation & Setup

### 1. Start the Backend Server
Navigate to the root directory and run the Django development server:
```bash
python manage.py runserver
```
The server will start listening at `http://127.0.0.1:8000/`.

### 2. Open the Frontend
Open `Frontend/index.html` directly in any web browser (Chrome, Edge, Firefox, Safari) or serve it locally.

---

## How to Test the Application

### 1. Default Seeding Account
The database is automatically pre-populated with test records when initialized. You can log in using:
*   **Email**: `rahul@gmail.com`
*   **Password**: `rahul123`

Once logged in, the dashboard will display his seeded financial logs:
*   **Total Income**: ₹60,000
*   **Total Expenses**: ₹450
*   **Total Savings**: ₹59,550
*   **Recent Transactions**: Lunch at Restaurant (Food) - ₹450
*   **Categories**: Food (Monthly limit: ₹8,000, 6% spent)

### 2. Automated API Testing
You can run the included Python test suite to verify all 20 API endpoints are working properly:
```bash
python scratch/test_api.py
```

---

## REST API Specifications (20 Endpoints)

### Module 1: User Management
1.  `POST /users/add/` - Create a user profile.
    ```json
    {
      "full_name": "Rahul Sharma",
      "email": "rahul@gmail.com",
      "phone": "9876543210",
      "password": "rahul123",
      "city": "Hyderabad"
    }
    ```
2.  `GET /users/` - List all registered user profiles.
3.  `PUT /users/update/<id>/` - Modify user profile fields.
4.  `DELETE /users/delete/<id>/` - Delete user profile.

### Module 2: Income Management
5.  `POST /income/add/` - Record an income transaction.
    ```json
    {
      "user_name": "Rahul Sharma",
      "source": "Salary",
      "amount": 60000,
      "received_date": "2026-07-01",
      "description": "Monthly Salary"
    }
    ```
6.  `GET /income/` - View income history (supports `?user_name=Rahul Sharma` filtering).
7.  `PUT /income/update/<id>/` - Edit an income transaction.
8.  `DELETE /income/delete/<id>/` - Delete an income transaction.

### Module 3: Expense Management
9.  `POST /expenses/add/` - Record a new expense.
    ```json
    {
      "user_name": "Rahul Sharma",
      "category": "Food",
      "amount": 450,
      "expense_date": "2026-07-05",
      "payment_method": "UPI",
      "description": "Lunch at Restaurant"
    }
    ```
10. `GET /expenses/` - View expense list (supports `?user_name=Rahul Sharma` and `?category=Food` filtering).
11. `PUT /expenses/update/<id>/` - Edit an expense transaction.
12. `DELETE /expenses/delete/<id>/` - Delete an expense transaction.

### Module 4: Category Management
13. `POST /categories/add/` - Create a custom category.
    ```json
    {
      "category_name": "Food",
      "monthly_limit": 8000,
      "description": "Daily meals and dining"
    }
    ```
14. `GET /categories/` - List all expense categories.
15. `PUT /categories/update/<id>/` - Edit category parameters and limits.
16. `DELETE /categories/delete/<id>/` - Remove category.

### Module 5: Budget Management
17. `POST /budgets/add/` - Configure monthly budgets and savings.
    ```json
    {
      "user_name": "Rahul Sharma",
      "month": "July 2026",
      "total_income": 60000,
      "total_expense": 35000
    }
    ```
18. `GET /budgets/` - List budget summaries (supports `?user_name=Rahul Sharma` filtering).
19. `PUT /budgets/update/<id>/` - Edit monthly budget logs.
20. `DELETE /budgets/delete/<id>/` - Remove budget record.
