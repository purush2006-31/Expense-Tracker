import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from Backend import db

# Utility function to parse JSON body
def get_json_data(request):
    if request.method in ['POST', 'PUT']:
        try:
            return json.loads(request.body.decode('utf-8'))
        except Exception:
            return {}
    return {}

# --- USER VIEWS ---

@csrf_exempt
def add_user_view(request):
    if request.method == 'POST':
        data = get_json_data(request)
        full_name = data.get('full_name')
        email = data.get('email')
        phone = data.get('phone')
        password = data.get('password')
        city = data.get('city')

        if not all([full_name, email, password]):
            return JsonResponse({'success': False, 'error': 'Missing required fields (full_name, email, password)'}, status=400)

        result = db.add_user(full_name, email, phone, password, city)
        if result['success']:
            return JsonResponse({'success': True, 'user_id': result['user_id']}, status=201)
        else:
            return JsonResponse({'success': False, 'error': result['error']}, status=400)
    
    return JsonResponse({'error': 'Method not allowed'}, status=45)

@csrf_exempt
def get_users_view(request):
    if request.method == 'GET':
        users = db.get_users()
        return JsonResponse(users, safe=False)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def update_user_view(request, id):
    if request.method == 'PUT':
        data = get_json_data(request)
        full_name = data.get('full_name')
        email = data.get('email')
        phone = data.get('phone')
        password = data.get('password')
        city = data.get('city')

        if not all([full_name, email, password]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        success = db.update_user(id, full_name, email, phone, password, city)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Failed to update user or email exists'}, status=400)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def delete_user_view(request, id):
    if request.method == 'DELETE':
        success = db.delete_user(id)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'User not found'}, status=404)
    return JsonResponse({'error': 'Method not allowed'}, status=405)


# --- INCOME VIEWS ---

@csrf_exempt
def add_income_view(request):
    if request.method == 'POST':
        data = get_json_data(request)
        user_name = data.get('user_name')
        source = data.get('source')
        amount = data.get('amount')
        received_date = data.get('received_date')
        description = data.get('description')

        if not all([user_name, source, amount, received_date]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        try:
            amount = float(amount)
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid amount'}, status=400)

        new_id = db.add_income(user_name, source, amount, received_date, description)
        return JsonResponse({'success': True, 'income_id': new_id}, status=201)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def get_incomes_view(request):
    if request.method == 'GET':
        user_name = request.GET.get('user_name')
        incomes = db.get_incomes(user_name)
        return JsonResponse(incomes, safe=False)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def update_income_view(request, id):
    if request.method == 'PUT':
        data = get_json_data(request)
        user_name = data.get('user_name')
        source = data.get('source')
        amount = data.get('amount')
        received_date = data.get('received_date')
        description = data.get('description')

        if not all([user_name, source, amount, received_date]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        try:
            amount = float(amount)
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid amount'}, status=400)

        success = db.update_income(id, user_name, source, amount, received_date, description)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Income record not found'}, status=404)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def delete_income_view(request, id):
    if request.method == 'DELETE':
        success = db.delete_income(id)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Income record not found'}, status=404)
    return JsonResponse({'error': 'Method not allowed'}, status=405)


# --- EXPENSE VIEWS ---

@csrf_exempt
def add_expense_view(request):
    if request.method == 'POST':
        data = get_json_data(request)
        user_name = data.get('user_name')
        category = data.get('category')
        amount = data.get('amount')
        expense_date = data.get('expense_date')
        payment_method = data.get('payment_method')
        description = data.get('description')

        if not all([user_name, category, amount, expense_date, payment_method]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        try:
            amount = float(amount)
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid amount'}, status=400)

        # Check Category Limit status if necessary, or just insert
        new_id = db.add_expense(user_name, category, amount, expense_date, payment_method, description)
        return JsonResponse({'success': True, 'expense_id': new_id}, status=201)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def get_expenses_view(request):
    if request.method == 'GET':
        user_name = request.GET.get('user_name')
        category = request.GET.get('category')
        expenses = db.get_expenses(user_name, category)
        return JsonResponse(expenses, safe=False)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def update_expense_view(request, id):
    if request.method == 'PUT':
        data = get_json_data(request)
        user_name = data.get('user_name')
        category = data.get('category')
        amount = data.get('amount')
        expense_date = data.get('expense_date')
        payment_method = data.get('payment_method')
        description = data.get('description')

        if not all([user_name, category, amount, expense_date, payment_method]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        try:
            amount = float(amount)
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid amount'}, status=400)

        success = db.update_expense(id, user_name, category, amount, expense_date, payment_method, description)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Expense record not found'}, status=404)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def delete_expense_view(request, id):
    if request.method == 'DELETE':
        success = db.delete_expense(id)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Expense record not found'}, status=404)
    return JsonResponse({'error': 'Method not allowed'}, status=405)


# --- CATEGORY VIEWS ---

@csrf_exempt
def add_category_view(request):
    if request.method == 'POST':
        data = get_json_data(request)
        category_name = data.get('category_name')
        monthly_limit = data.get('monthly_limit')
        description = data.get('description')

        if not all([category_name, monthly_limit]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        try:
            monthly_limit = float(monthly_limit)
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid monthly limit'}, status=400)

        result = db.add_category(category_name, monthly_limit, description)
        if result['success']:
            return JsonResponse({'success': True, 'category_id': result['category_id']}, status=201)
        else:
            return JsonResponse({'success': False, 'error': result['error']}, status=400)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def get_categories_view(request):
    if request.method == 'GET':
        categories = db.get_categories()
        return JsonResponse(categories, safe=False)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def update_category_view(request, id):
    if request.method == 'PUT':
        data = get_json_data(request)
        category_name = data.get('category_name')
        monthly_limit = data.get('monthly_limit')
        description = data.get('description')

        if not all([category_name, monthly_limit]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        try:
            monthly_limit = float(monthly_limit)
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid monthly limit'}, status=400)

        success = db.update_category(id, category_name, monthly_limit, description)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Category not found or name already exists'}, status=400)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def delete_category_view(request, id):
    if request.method == 'DELETE':
        success = db.delete_category(id)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Category not found'}, status=404)
    return JsonResponse({'error': 'Method not allowed'}, status=405)


# --- BUDGET VIEWS ---

@csrf_exempt
def add_budget_view(request):
    if request.method == 'POST':
        data = get_json_data(request)
        user_name = data.get('user_name')
        month = data.get('month')
        total_income = data.get('total_income')
        total_expense = data.get('total_expense')
        savings = data.get('savings')
        budget_status = data.get('budget_status')

        if not all([user_name, month, total_income, total_expense]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        try:
            total_income = float(total_income)
            total_expense = float(total_expense)
            if savings is not None:
                savings = float(savings)
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid numeric values'}, status=400)

        new_id = db.add_budget(user_name, month, total_income, total_expense, savings, budget_status)
        return JsonResponse({'success': True, 'budget_id': new_id}, status=201)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def get_budgets_view(request):
    if request.method == 'GET':
        user_name = request.GET.get('user_name')
        budgets = db.get_budgets(user_name)
        return JsonResponse(budgets, safe=False)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def update_budget_view(request, id):
    if request.method == 'PUT':
        data = get_json_data(request)
        user_name = data.get('user_name')
        month = data.get('month')
        total_income = data.get('total_income')
        total_expense = data.get('total_expense')
        savings = data.get('savings')
        budget_status = data.get('budget_status')

        if not all([user_name, month, total_income, total_expense]):
            return JsonResponse({'success': False, 'error': 'Missing required fields'}, status=400)

        try:
            total_income = float(total_income)
            total_expense = float(total_expense)
            if savings is not None:
                savings = float(savings)
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid numeric values'}, status=400)

        success = db.update_budget(id, user_name, month, total_income, total_expense, savings, budget_status)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Budget not found'}, status=404)
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@csrf_exempt
def delete_budget_view(request, id):
    if request.method == 'DELETE':
        success = db.delete_budget(id)
        if success:
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Budget not found'}, status=404)
    return JsonResponse({'error': 'Method not allowed'}, status=405)
