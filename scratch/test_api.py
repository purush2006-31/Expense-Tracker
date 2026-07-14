import urllib.request
import json

API_BASE = "http://127.0.0.1:8000"

def send_request(url, method="GET", data=None):
    req = urllib.request.Request(url, method=method)
    if data:
        req.add_header("Content-Type", "application/json")
        json_data = json.dumps(data).encode("utf-8")
    else:
        json_data = None
    try:
        with urllib.request.urlopen(req, data=json_data) as response:
            res = response.read().decode("utf-8")
            return response.status, json.loads(res) if res else None
    except urllib.error.HTTPError as e:
        res = e.read().decode("utf-8")
        return e.code, json.loads(res) if res else None
    except Exception as e:
        return 500, str(e)

def run_tests():
    print("--- Running Backend API CRUD Tests ---")
    
    # 1. Test User Add (POST)
    new_user = {
        "full_name": "Test User",
        "email": "test@gmail.com",
        "phone": "1234567890",
        "password": "password123",
        "city": "Mumbai"
    }
    status, res = send_request(f"{API_BASE}/users/add/", "POST", new_user)
    print(f"POST /users/add/ status: {status}, response: {res}")
    assert status == 201 and res["success"] == True
    user_id = res["user_id"]

    # 2. Test Get Users (GET)
    status, res = send_request(f"{API_BASE}/users/")
    print(f"GET /users/ status: {status}, count: {len(res) if isinstance(res, list) else res}")
    assert status == 200 and any(u["user_id"] == user_id for u in res)

    # 3. Test Update User (PUT)
    updated_user = {
        "full_name": "Test User Updated",
        "email": "test_updated@gmail.com",
        "phone": "0987654321",
        "password": "newpassword123",
        "city": "Pune"
    }
    status, res = send_request(f"{API_BASE}/users/update/{user_id}/", "PUT", updated_user)
    print(f"PUT /users/update/{user_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 4. Test Delete User (DELETE)
    status, res = send_request(f"{API_BASE}/users/delete/{user_id}/", "DELETE")
    print(f"DELETE /users/delete/{user_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 5. Test Income Add (POST)
    new_income = {
        "user_name": "Rahul Sharma",
        "source": "Freelance",
        "amount": 12000,
        "received_date": "2026-07-10",
        "description": "Website Design"
    }
    status, res = send_request(f"{API_BASE}/income/add/", "POST", new_income)
    print(f"POST /income/add/ status: {status}, response: {res}")
    assert status == 201 and res["success"] == True
    income_id = res["income_id"]

    # 6. Test Get Incomes (GET)
    status, res = send_request(f"{API_BASE}/income/")
    print(f"GET /income/ status: {status}, count: {len(res) if isinstance(res, list) else res}")
    assert status == 200

    # 7. Test Update Income (PUT)
    updated_income = {
        "user_name": "Rahul Sharma",
        "source": "Freelance",
        "amount": 15000,
        "received_date": "2026-07-10",
        "description": "Website Design and Hosting"
    }
    status, res = send_request(f"{API_BASE}/income/update/{income_id}/", "PUT", updated_income)
    print(f"PUT /income/update/{income_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 8. Test Delete Income (DELETE)
    status, res = send_request(f"{API_BASE}/income/delete/{income_id}/", "DELETE")
    print(f"DELETE /income/delete/{income_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 9. Test Category Add (POST)
    new_cat = {
        "category_name": "Travel",
        "monthly_limit": 5000,
        "description": "Fuel and Cab bookings"
    }
    status, res = send_request(f"{API_BASE}/categories/add/", "POST", new_cat)
    print(f"POST /categories/add/ status: {status}, response: {res}")
    assert status == 201 and res["success"] == True
    cat_id = res["category_id"]

    # 10. Test Get Categories (GET)
    status, res = send_request(f"{API_BASE}/categories/")
    print(f"GET /categories/ status: {status}, count: {len(res) if isinstance(res, list) else res}")
    assert status == 200

    # 11. Test Update Category (PUT)
    updated_cat = {
        "category_name": "Travel",
        "monthly_limit": 6000,
        "description": "Fuel, Cab and flights"
    }
    status, res = send_request(f"{API_BASE}/categories/update/{cat_id}/", "PUT", updated_cat)
    print(f"PUT /categories/update/{cat_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 12. Test Delete Category (DELETE)
    status, res = send_request(f"{API_BASE}/categories/delete/{cat_id}/", "DELETE")
    print(f"DELETE /categories/delete/{cat_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 13. Test Expense Add (POST)
    new_expense = {
        "user_name": "Rahul Sharma",
        "category": "Food",
        "amount": 250,
        "expense_date": "2026-07-06",
        "payment_method": "Cash",
        "description": "Snacks at Office"
    }
    status, res = send_request(f"{API_BASE}/expenses/add/", "POST", new_expense)
    print(f"POST /expenses/add/ status: {status}, response: {res}")
    assert status == 201 and res["success"] == True
    expense_id = res["expense_id"]

    # 14. Test Get Expenses (GET)
    status, res = send_request(f"{API_BASE}/expenses/")
    print(f"GET /expenses/ status: {status}, count: {len(res) if isinstance(res, list) else res}")
    assert status == 200

    # 15. Test Update Expense (PUT)
    updated_expense = {
        "user_name": "Rahul Sharma",
        "category": "Food",
        "amount": 300,
        "expense_date": "2026-07-06",
        "payment_method": "UPI",
        "description": "Snacks at Office and Tea"
    }
    status, res = send_request(f"{API_BASE}/expenses/update/{expense_id}/", "PUT", updated_expense)
    print(f"PUT /expenses/update/{expense_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 16. Test Delete Expense (DELETE)
    status, res = send_request(f"{API_BASE}/expenses/delete/{expense_id}/", "DELETE")
    print(f"DELETE /expenses/delete/{expense_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 17. Test Budget Add (POST)
    new_budget = {
        "user_name": "Rahul Sharma",
        "month": "August 2026",
        "total_income": 60000,
        "total_expense": 40000
    }
    status, res = send_request(f"{API_BASE}/budgets/add/", "POST", new_budget)
    print(f"POST /budgets/add/ status: {status}, response: {res}")
    assert status == 201 and res["success"] == True
    budget_id = res["budget_id"]

    # 18. Test Get Budgets (GET)
    status, res = send_request(f"{API_BASE}/budgets/")
    print(f"GET /budgets/ status: {status}, count: {len(res) if isinstance(res, list) else res}")
    assert status == 200

    # 19. Test Update Budget (PUT)
    updated_budget = {
        "user_name": "Rahul Sharma",
        "month": "August 2026",
        "total_income": 60000,
        "total_expense": 45000
    }
    status, res = send_request(f"{API_BASE}/budgets/update/{budget_id}/", "PUT", updated_budget)
    print(f"PUT /budgets/update/{budget_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    # 20. Test Delete Budget (DELETE)
    status, res = send_request(f"{API_BASE}/budgets/delete/{budget_id}/", "DELETE")
    print(f"DELETE /budgets/delete/{budget_id}/ status: {status}, response: {res}")
    assert status == 200 and res["success"] == True

    print("\n>>> ALL 20 API ENDPOINTS WORKED PERFECTLY! CRUD TESTS SUCCESSFUL! <<<")

if __name__ == "__main__":
    run_tests()
