import sqlite3
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / 'db.sqlite3'

def get_db_connection():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Create tables
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        password TEXT NOT NULL,
        city TEXT
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS income (
        income_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_name TEXT NOT NULL,
        source TEXT NOT NULL,
        amount REAL NOT NULL,
        received_date TEXT NOT NULL,
        description TEXT
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS expenses (
        expense_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_name TEXT NOT NULL,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        expense_date TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        description TEXT
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS categories (
        category_id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_name TEXT UNIQUE NOT NULL,
        monthly_limit REAL NOT NULL,
        description TEXT
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS budgets (
        budget_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_name TEXT NOT NULL,
        month TEXT NOT NULL,
        total_income REAL NOT NULL,
        total_expense REAL NOT NULL,
        savings REAL NOT NULL,
        budget_status TEXT NOT NULL
    )
    ''')

    conn.commit()

    # Seed initial testing data if database is empty
    cursor.execute('SELECT COUNT(*) FROM users')
    if cursor.fetchone()[0] == 0:
        # Seed User
        cursor.execute('''
        INSERT INTO users (user_id, full_name, email, phone, password, city)
        VALUES (?, ?, ?, ?, ?, ?)
        ''', (101, 'Rahul Sharma', 'rahul@gmail.com', '9876543210', 'rahul123', 'Hyderabad'))

        # Seed Income
        cursor.execute('''
        INSERT INTO income (income_id, user_name, source, amount, received_date, description)
        VALUES (?, ?, ?, ?, ?, ?)
        ''', (201, 'Rahul Sharma', 'Salary', 60000.0, '2026-07-01', 'Monthly Salary'))

        # Seed Expense
        cursor.execute('''
        INSERT INTO expenses (expense_id, user_name, category, amount, expense_date, payment_method, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (301, 'Rahul Sharma', 'Food', 450.0, '2026-07-05', 'UPI', 'Lunch at Restaurant'))

        # Seed Category
        cursor.execute('''
        INSERT INTO categories (category_id, category_name, monthly_limit, description)
        VALUES (?, ?, ?, ?)
        ''', (401, 'Food', 8000.0, 'Daily meals and dining'))

        # Seed Budget
        cursor.execute('''
        INSERT INTO budgets (budget_id, user_name, month, total_income, total_expense, savings, budget_status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (501, 'Rahul Sharma', 'July 2026', 60000.0, 35000.0, 25000.0, 'Under Budget'))

        conn.commit()

    conn.close()

# Users Operations
def add_user(full_name, email, phone, password, city):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('''
        INSERT INTO users (full_name, email, phone, password, city)
        VALUES (?, ?, ?, ?, ?)
        ''', (full_name, email, phone, password, city))
        conn.commit()
        new_id = cursor.lastrowid
        return {'success': True, 'user_id': new_id}
    except sqlite3.IntegrityError:
        return {'success': False, 'error': 'Email already exists'}
    finally:
        conn.close()

def get_users():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users')
    rows = cursor.fetchall()
    users = [dict(row) for row in rows]
    conn.close()
    return users

def get_user(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE user_id = ?', (user_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def get_user_by_email(email):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def update_user(user_id, full_name, email, phone, password, city):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('''
        UPDATE users
        SET full_name = ?, email = ?, phone = ?, password = ?, city = ?
        WHERE user_id = ?
        ''', (full_name, email, phone, password, city, user_id))
        conn.commit()
        return cursor.rowcount > 0
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def delete_user(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM users WHERE user_id = ?', (user_id,))
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count > 0

# Income Operations
def add_income(user_name, source, amount, received_date, description):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO income (user_name, source, amount, received_date, description)
    VALUES (?, ?, ?, ?, ?)
    ''', (user_name, source, amount, received_date, description))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return new_id

def get_incomes(user_name=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    if user_name:
        cursor.execute('SELECT * FROM income WHERE user_name = ?', (user_name,))
    else:
        cursor.execute('SELECT * FROM income')
    rows = cursor.fetchall()
    incomes = [dict(row) for row in rows]
    conn.close()
    return incomes

def get_income(income_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM income WHERE income_id = ?', (income_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def update_income(income_id, user_name, source, amount, received_date, description):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
    UPDATE income
    SET user_name = ?, source = ?, amount = ?, received_date = ?, description = ?
    WHERE income_id = ?
    ''', (user_name, source, amount, received_date, description, income_id))
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count > 0

def delete_income(income_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM income WHERE income_id = ?', (income_id,))
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count > 0

# Expense Operations
def add_expense(user_name, category, amount, expense_date, payment_method, description):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO expenses (user_name, category, amount, expense_date, payment_method, description)
    VALUES (?, ?, ?, ?, ?, ?)
    ''', (user_name, category, amount, expense_date, payment_method, description))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return new_id

def get_expenses(user_name=None, category=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    if user_name and category:
        cursor.execute('SELECT * FROM expenses WHERE user_name = ? AND category = ?', (user_name, category))
    elif user_name:
        cursor.execute('SELECT * FROM expenses WHERE user_name = ?', (user_name,))
    elif category:
        cursor.execute('SELECT * FROM expenses WHERE category = ?', (category,))
    else:
        cursor.execute('SELECT * FROM expenses')
    rows = cursor.fetchall()
    expenses = [dict(row) for row in rows]
    conn.close()
    return expenses

def get_expense(expense_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM expenses WHERE expense_id = ?', (expense_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def update_expense(expense_id, user_name, category, amount, expense_date, payment_method, description):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
    UPDATE expenses
    SET user_name = ?, category = ?, amount = ?, expense_date = ?, payment_method = ?, description = ?
    WHERE expense_id = ?
    ''', (user_name, category, amount, expense_date, payment_method, description, expense_id))
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count > 0

def delete_expense(expense_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM expenses WHERE expense_id = ?', (expense_id,))
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count > 0

# Category Operations
def add_category(category_name, monthly_limit, description):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('''
        INSERT INTO categories (category_name, monthly_limit, description)
        VALUES (?, ?, ?)
        ''', (category_name, monthly_limit, description))
        conn.commit()
        new_id = cursor.lastrowid
        return {'success': True, 'category_id': new_id}
    except sqlite3.IntegrityError:
        return {'success': False, 'error': 'Category name already exists'}
    finally:
        conn.close()

def get_categories():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM categories')
    rows = cursor.fetchall()
    categories = [dict(row) for row in rows]
    conn.close()
    return categories

def get_category(category_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM categories WHERE category_id = ?', (category_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def update_category(category_id, category_name, monthly_limit, description):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('''
        UPDATE categories
        SET category_name = ?, monthly_limit = ?, description = ?
        WHERE category_id = ?
        ''', (category_name, monthly_limit, description, category_id))
        conn.commit()
        return cursor.rowcount > 0
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def delete_category(category_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM categories WHERE category_id = ?', (category_id,))
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count > 0

# Budget Operations
def add_budget(user_name, month, total_income, total_expense, savings=None, budget_status=None):
    if savings is None:
        savings = float(total_income) - float(total_expense)
    if budget_status is None:
        budget_status = 'Under Budget' if float(total_expense) <= float(total_income) else 'Over Budget'
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
    INSERT INTO budgets (user_name, month, total_income, total_expense, savings, budget_status)
    VALUES (?, ?, ?, ?, ?, ?)
    ''', (user_name, month, total_income, total_expense, savings, budget_status))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return new_id

def get_budgets(user_name=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    if user_name:
        cursor.execute('SELECT * FROM budgets WHERE user_name = ?', (user_name,))
    else:
        cursor.execute('SELECT * FROM budgets')
    rows = cursor.fetchall()
    budgets = [dict(row) for row in rows]
    conn.close()
    return budgets

def get_budget(budget_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM budgets WHERE budget_id = ?', (budget_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def update_budget(budget_id, user_name, month, total_income, total_expense, savings=None, budget_status=None):
    if savings is None:
        savings = float(total_income) - float(total_expense)
    if budget_status is None:
        budget_status = 'Under Budget' if float(total_expense) <= float(total_income) else 'Over Budget'

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
    UPDATE budgets
    SET user_name = ?, month = ?, total_income = ?, total_expense = ?, savings = ?, budget_status = ?
    WHERE budget_id = ?
    ''', (user_name, month, total_income, total_expense, savings, budget_status, budget_id))
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count > 0

def delete_budget(budget_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM budgets WHERE budget_id = ?', (budget_id,))
    conn.commit()
    count = cursor.rowcount
    conn.close()
    return count > 0
