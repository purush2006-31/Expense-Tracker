from django.urls import path
from Backend import views

urlpatterns = [
    # Users
    path('users/add/', views.add_user_view, name='add_user'),
    path('users/', views.get_users_view, name='get_users'),
    path('users/update/<int:id>/', views.update_user_view, name='update_user'),
    path('users/delete/<int:id>/', views.delete_user_view, name='delete_user'),

    # Income
    path('income/add/', views.add_income_view, name='add_income'),
    path('income/', views.get_incomes_view, name='get_incomes'),
    path('income/update/<int:id>/', views.update_income_view, name='update_income'),
    path('income/delete/<int:id>/', views.delete_income_view, name='delete_income'),

    # Expenses
    path('expenses/add/', views.add_expense_view, name='add_expense'),
    path('expenses/', views.get_expenses_view, name='get_expenses'),
    path('expenses/update/<int:id>/', views.update_expense_view, name='update_expense'),
    path('expenses/delete/<int:id>/', views.delete_expense_view, name='delete_expense'),

    # Categories
    path('categories/add/', views.add_category_view, name='add_category'),
    path('categories/', views.get_categories_view, name='get_categories'),
    path('categories/update/<int:id>/', views.update_category_view, name='update_category'),
    path('categories/delete/<int:id>/', views.delete_category_view, name='delete_category'),

    # Budgets
    path('budgets/add/', views.add_budget_view, name='add_budget'),
    path('budgets/', views.get_budgets_view, name='get_budgets'),
    path('budgets/update/<int:id>/', views.update_budget_view, name='update_budget'),
    path('budgets/delete/<int:id>/', views.delete_budget_view, name='delete_budget'),
]
