const API_BASE = "http://127.0.0.1:8000";

// Retrieve current logged in user
function getCurrentUser() {
  const userStr = localStorage.getItem("currentUser");
  return userStr ? JSON.parse(userStr) : null;
}

// Set active navigation page
function setActiveNavLink() {
  const currentPath = window.location.pathname;
  const pageName = currentPath.split("/").pop() || "index.html";
  const navItems = document.querySelectorAll(".nav-item");
  
  navItems.forEach(item => {
    const link = item.querySelector("a");
    if (link) {
      const href = link.getAttribute("href");
      if (href === pageName) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    }
  });
}

// Injects the premium navigation bar dynamically
function renderNavbar() {
  const user = getCurrentUser();
  const navbarContainer = document.getElementById("navbar-container");
  if (!navbarContainer) return;

  let menuItems = `
    <li class="nav-item"><a href="index.html">Home</a></li>
  `;

  if (user) {
    menuItems += `
      <li class="nav-item"><a href="dashboard.html">Dashboard</a></li>
      <li class="nav-item"><a href="income.html">Income</a></li>
      <li class="nav-item"><a href="expenses.html">Expenses</a></li>
      <li class="nav-item"><a href="categories.html">Categories</a></li>
      <li class="nav-item"><a href="budget.html">Budget</a></li>
    `;
  }

  let userPanel = "";
  if (user) {
    userPanel = `
      <div class="nav-user">
        <span class="nav-username"><i class="fas fa-user-circle"></i> ${user.full_name}</span>
        <button class="btn btn-secondary btn-sm" onclick="logoutUser()">Logout</button>
      </div>
    `;
  } else {
    userPanel = `
      <div class="nav-user">
        <a href="login.html" class="btn btn-secondary btn-sm">Login</a>
        <a href="register.html" class="btn btn-primary btn-sm">Register</a>
      </div>
    `;
  }

  navbarContainer.innerHTML = `
    <nav class="navbar">
      <div class="nav-brand" onclick="window.location.href='index.html'">
        <i class="fas fa-wallet"></i> ExpenseTracker
      </div>
      <ul class="nav-menu">
        ${menuItems}
      </ul>
      ${userPanel}
    </nav>
  `;

  setActiveNavLink();
}

// Clear storage and logout
function logoutUser() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// Route Guard to protect private pages
function checkAuth() {
  const user = getCurrentUser();
  const currentPath = window.location.pathname;
  const pageName = currentPath.split("/").pop() || "index.html";
  
  const publicPages = ["index.html", "login.html", "register.html", ""];
  
  if (!user && !publicPages.includes(pageName)) {
    window.location.href = "login.html";
  } else if (user && (pageName === "login.html" || pageName === "register.html")) {
    window.location.href = "dashboard.html";
  }
}

// Run auth check and render navbar when script loads
document.addEventListener("DOMContentLoaded", () => {
  checkAuth();
  renderNavbar();
  initPageContent();
});

// Format Currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
}

// Display Toast Alert
function showAlert(message, type = "success") {
  const alertContainer = document.getElementById("alert-container");
  if (!alertContainer) return;
  
  alertContainer.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
  alertContainer.style.display = "block";
  
  setTimeout(() => {
    alertContainer.style.display = "none";
  }, 4000);
}

// Dispatch Page Initializations
function initPageContent() {
  const path = window.location.pathname;
  const page = path.split("/").pop() || "index.html";

  switch (page) {
    case "index.html":
      initIndexPage();
      break;
    case "login.html":
      initLoginPage();
      break;
    case "register.html":
      initRegisterPage();
      break;
    case "dashboard.html":
      initDashboardPage();
      break;
    case "income.html":
      initIncomePage();
      break;
    case "expenses.html":
      initExpensesPage();
      break;
    case "categories.html":
      initCategoriesPage();
      break;
    case "budget.html":
      initBudgetPage();
      break;
  }
}

// ==========================================
// PAGE INITIALIZATION FUNCTIONS
// ==========================================

// --- Home / Index Page ---
async function initIndexPage() {
  const user = getCurrentUser();
  const welcomeSection = document.getElementById("welcome-section");
  const summaryCards = document.getElementById("summary-cards");

  if (!welcomeSection) return;

  if (user) {
    welcomeSection.innerHTML = `
      <h1 class="hero-title">Welcome back, <span>${user.full_name}</span></h1>
      <p>Navigate to your dashboard to view your insights, or log new financial records.</p>
      <div class="hero-buttons">
        <a href="dashboard.html" class="btn btn-primary">Go to Dashboard</a>
        <a href="expenses.html" class="btn btn-secondary">Record Expense</a>
      </div>
    `;
    
    // Fetch and show actual totals
    try {
      const [incomes, expenses] = await Promise.all([
        fetch(`${API_BASE}/income/?user_name=${encodeURIComponent(user.full_name)}`).then(r => r.json()),
        fetch(`${API_BASE}/expenses/?user_name=${encodeURIComponent(user.full_name)}`).then(r => r.json())
      ]);
      
      const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
      const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
      const savings = totalIncome - totalExpense;

      if (summaryCards) {
        summaryCards.innerHTML = `
          <div class="card stat-card success">
            <div class="stat-info">
              <h3>Total Income</h3>
              <div class="value">${formatCurrency(totalIncome)}</div>
            </div>
            <div class="stat-icon"><i class="fas fa-arrow-down"></i></div>
          </div>
          <div class="card stat-card danger">
            <div class="stat-info">
              <h3>Total Expenses</h3>
              <div class="value">${formatCurrency(totalExpense)}</div>
            </div>
            <div class="stat-icon"><i class="fas fa-arrow-up"></i></div>
          </div>
          <div class="card stat-card primary">
            <div class="stat-info">
              <h3>Total Savings</h3>
              <div class="value">${formatCurrency(savings)}</div>
            </div>
            <div class="stat-icon"><i class="fas fa-wallet"></i></div>
          </div>
        `;
      }
    } catch (e) {
      console.error(e);
    }
  } else {
    welcomeSection.innerHTML = `
      <h1>Manage Your Money, <span>Effortlessly</span></h1>
      <p>Take control of your spending. Set budgets, track income and expenses, and visualize your financial health with interactive dashboard analytics.</p>
      <div class="hero-buttons">
        <a href="login.html" class="btn btn-primary">Get Started</a>
        <a href="register.html" class="btn btn-secondary">Create Account</a>
      </div>
    `;
  }
}

// --- Login Page ---
function initLoginPage() {
  const form = document.getElementById("login-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      const response = await fetch(`${API_BASE}/users/`);
      const users = await response.json();
      
      const matched = users.find(u => u.email === email && u.password === password);
      
      if (matched) {
        localStorage.setItem("currentUser", JSON.stringify(matched));
        window.location.href = "dashboard.html";
      } else {
        showAlert("Invalid email or password", "danger");
      }
    } catch (err) {
      showAlert("Server communication error", "danger");
    }
  });
}

// --- Register Page ---
function initRegisterPage() {
  const form = document.getElementById("register-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fullName = document.getElementById("full_name").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const password = document.getElementById("password").value;
    const city = document.getElementById("city").value;

    try {
      const response = await fetch(`${API_BASE}/users/add/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email: email,
          phone: phone,
          password: password,
          city: city
        })
      });

      const resData = await response.json();
      if (resData.success) {
        showAlert("Registration successful! Redirecting to login...", "success");
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1500);
      } else {
        showAlert(resData.error || "Registration failed", "danger");
      }
    } catch (err) {
      showAlert("Server communication error", "danger");
    }
  });
}

// --- Dashboard Page ---
async function initDashboardPage() {
  const user = getCurrentUser();
  if (!user) return;

  try {
    // 1. Fetch Incomes, Expenses, and Categories
    const [incomes, expenses, categories] = await Promise.all([
      fetch(`${API_BASE}/income/?user_name=${encodeURIComponent(user.full_name)}`).then(r => r.json()),
      fetch(`${API_BASE}/expenses/?user_name=${encodeURIComponent(user.full_name)}`).then(r => r.json()),
      fetch(`${API_BASE}/categories/`).then(r => r.json())
    ]);

    // 2. Set Totals
    const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const savings = totalIncome - totalExpense;

    document.getElementById("total-income").innerText = formatCurrency(totalIncome);
    document.getElementById("total-expenses").innerText = formatCurrency(totalExpense);
    
    const savingsEl = document.getElementById("total-savings");
    savingsEl.innerText = formatCurrency(savings);
    if (savings < 0) {
      savingsEl.style.color = "var(--danger)";
    } else {
      savingsEl.style.color = "var(--success)";
    }

    // 3. Recent Transactions (Merge Incomes & Expenses)
    const combinedTrans = [];
    incomes.forEach(i => {
      combinedTrans.push({
        id: i.income_id,
        type: "income",
        source: i.source,
        amount: i.amount,
        date: i.received_date,
        description: i.description
      });
    });
    expenses.forEach(e => {
      combinedTrans.push({
        id: e.expense_id,
        type: "expense",
        source: `${e.category} (${e.payment_method})`,
        amount: e.amount,
        date: e.expense_date,
        description: e.description
      });
    });

    // Sort descending by date
    combinedTrans.sort((a, b) => new Date(b.date) - new Date(a.date));

    const recTable = document.getElementById("recent-transactions-tbody");
    if (recTable) {
      if (combinedTrans.length === 0) {
        recTable.innerHTML = `<tr><td colspan="4" style="text-align:center;">No recent transactions.</td></tr>`;
      } else {
        recTable.innerHTML = combinedTrans.slice(0, 5).map(t => `
          <tr>
            <td>${t.date}</td>
            <td>${t.description || t.source}</td>
            <td><span class="badge ${t.type === 'income' ? 'badge-success' : 'badge-danger'}">${t.type}</span></td>
            <td style="font-weight: 700; color: ${t.type === 'income' ? 'var(--success)' : 'var(--danger)'}">
              ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
            </td>
          </tr>
        `).join("");
      }
    }

    // 4. Category breakdown progress bars
    const catContainer = document.getElementById("category-breakdown-container");
    if (catContainer) {
      // Group expenses by category
      const expenseMap = {};
      expenses.forEach(e => {
        expenseMap[e.category] = (expenseMap[e.category] || 0) + e.amount;
      });

      if (categories.length === 0) {
        catContainer.innerHTML = `<p style="color:var(--text-muted);">No categories available. Please add categories first.</p>`;
      } else {
        catContainer.innerHTML = categories.map(cat => {
          const spent = expenseMap[cat.category_name] || 0;
          const limit = cat.monthly_limit;
          const percentage = Math.min((spent / limit) * 100, 100).toFixed(0);
          const isOver = spent > limit;
          
          return `
            <div class="category-progress-container">
              <div class="category-progress-header">
                <span style="font-weight:600;">${cat.category_name}</span>
                <span style="color:var(--text-muted);">${formatCurrency(spent)} / ${formatCurrency(limit)} (${percentage}%)</span>
              </div>
              <div class="category-progress-bg">
                <div class="category-progress-bar ${isOver ? 'limit-warning' : 'normal'}" style="width: ${percentage}%"></div>
              </div>
            </div>
          `;
        }).join("");
      }
    }

  } catch (err) {
    console.error(err);
    showAlert("Failed to load dashboard statistics", "danger");
  }
}

// --- Income Page ---
let allIncomes = [];
async function initIncomePage() {
  const user = getCurrentUser();
  if (!user) return;

  const form = document.getElementById("add-income-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const source = document.getElementById("source").value;
      const amount = document.getElementById("amount").value;
      const date = document.getElementById("received_date").value;
      const description = document.getElementById("description").value;

      try {
        const response = await fetch(`${API_BASE}/income/add/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_name: user.full_name,
            source: source,
            amount: amount,
            received_date: date,
            description: description
          })
        });

        const resData = await response.json();
        if (resData.success) {
          showAlert("Income transaction added successfully!", "success");
          form.reset();
          loadIncomeHistory();
        } else {
          showAlert(resData.error || "Failed to add income", "danger");
        }
      } catch (err) {
        showAlert("Server connection error", "danger");
      }
    });
  }

  loadIncomeHistory();
}

async function loadIncomeHistory() {
  const user = getCurrentUser();
  if (!user) return;

  const tbody = document.getElementById("income-tbody");
  if (!tbody) return;

  try {
    const response = await fetch(`${API_BASE}/income/?user_name=${encodeURIComponent(user.full_name)}`);
    allIncomes = await response.json();

    // Sort by date descending
    allIncomes.sort((a, b) => new Date(b.received_date) - new Date(a.received_date));

    if (allIncomes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No income history found.</td></tr>`;
      return;
    }

    tbody.innerHTML = allIncomes.map(item => `
      <tr id="income-row-${item.income_id}">
        <td>${item.received_date}</td>
        <td>${item.source}</td>
        <td>${item.description || '-'}</td>
        <td style="font-weight: 700; color: var(--success);">${formatCurrency(item.amount)}</td>
        <td>
          <div class="action-icons">
            <button class="action-btn edit-btn" onclick="openEditIncome(${item.income_id})"><i class="fas fa-edit"></i></button>
            <button class="action-btn delete-btn" onclick="deleteIncome(${item.income_id})"><i class="fas fa-trash-alt"></i></button>
          </div>
        </td>
      </tr>
    `).join("");
  } catch (err) {
    showAlert("Failed to load income records", "danger");
  }
}

async function deleteIncome(id) {
  if (!confirm("Are you sure you want to delete this income record?")) return;

  try {
    const response = await fetch(`${API_BASE}/income/delete/${id}/`, {
      method: "DELETE"
    });
    const resData = await response.json();
    if (resData.success) {
      showAlert("Record deleted successfully", "success");
      loadIncomeHistory();
    } else {
      showAlert("Failed to delete record", "danger");
    }
  } catch (err) {
    showAlert("Server communication error", "danger");
  }
}

function openEditIncome(id) {
  const item = allIncomes.find(i => i.income_id === id);
  if (!item) return;

  const row = document.getElementById(`income-row-${id}`);
  if (!row) return;

  row.innerHTML = `
    <td><input type="date" class="form-control" id="edit-inc-date-${id}" value="${item.received_date}"></td>
    <td><input type="text" class="form-control" id="edit-inc-source-${id}" value="${item.source}"></td>
    <td><input type="text" class="form-control" id="edit-inc-desc-${id}" value="${item.description || ''}"></td>
    <td><input type="number" class="form-control" id="edit-inc-amount-${id}" value="${item.amount}"></td>
    <td>
      <div class="action-icons">
        <button class="action-btn edit-btn" onclick="saveEditIncome(${id})"><i class="fas fa-save"></i></button>
        <button class="action-btn delete-btn" onclick="loadIncomeHistory()"><i class="fas fa-times"></i></button>
      </div>
    </td>
  `;
}

async function saveEditIncome(id) {
  const user = getCurrentUser();
  const date = document.getElementById(`edit-inc-date-${id}`).value;
  const source = document.getElementById(`edit-inc-source-${id}`).value;
  const desc = document.getElementById(`edit-inc-desc-${id}`).value;
  const amount = document.getElementById(`edit-inc-amount-${id}`).value;

  if (!date || !source || !amount) {
    showAlert("Please fill in all fields", "danger");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/income/update/${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_name: user.full_name,
        source: source,
        amount: amount,
        received_date: date,
        description: desc
      })
    });

    const resData = await response.json();
    if (resData.success) {
      showAlert("Record updated successfully!", "success");
      loadIncomeHistory();
    } else {
      showAlert("Failed to update record", "danger");
    }
  } catch (err) {
    showAlert("Server communication error", "danger");
  }
}

// --- Expenses Page ---
let allExpenses = [];
async function initExpensesPage() {
  const user = getCurrentUser();
  if (!user) return;

  const form = document.getElementById("add-expense-form");
  const categorySelect = document.getElementById("category");
  const filterSelect = document.getElementById("filter-category");

  // Load Categories into selects
  try {
    const catResponse = await fetch(`${API_BASE}/categories/`);
    const categories = await catResponse.json();

    const optionsStr = categories.map(c => `<option value="${c.category_name}">${c.category_name}</option>`).join("");
    if (categorySelect) categorySelect.innerHTML += optionsStr;
    if (filterSelect) filterSelect.innerHTML += optionsStr;
  } catch (err) {
    console.error(err);
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const category = document.getElementById("category").value;
      const amount = document.getElementById("amount").value;
      const date = document.getElementById("expense_date").value;
      const paymentMethod = document.getElementById("payment_method").value;
      const description = document.getElementById("description").value;

      try {
        const response = await fetch(`${API_BASE}/expenses/add/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_name: user.full_name,
            category: category,
            amount: amount,
            expense_date: date,
            payment_method: paymentMethod,
            description: description
          })
        });

        const resData = await response.json();
        if (resData.success) {
          showAlert("Expense recorded successfully!", "success");
          form.reset();
          loadExpenseHistory();
        } else {
          showAlert(resData.error || "Failed to record expense", "danger");
        }
      } catch (err) {
        showAlert("Server connection error", "danger");
      }
    });
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", () => {
      applyExpenseFilters();
    });
  }

  loadExpenseHistory();
}

async function loadExpenseHistory() {
  const user = getCurrentUser();
  if (!user) return;

  const tbody = document.getElementById("expenses-tbody");
  if (!tbody) return;

  try {
    const response = await fetch(`${API_BASE}/expenses/?user_name=${encodeURIComponent(user.full_name)}`);
    allExpenses = await response.json();

    // Sort by date descending
    allExpenses.sort((a, b) => new Date(b.expense_date) - new Date(a.expense_date));

    renderExpensesTable(allExpenses);
  } catch (err) {
    showAlert("Failed to load expenses history", "danger");
  }
}

function renderExpensesTable(list) {
  const tbody = document.getElementById("expenses-tbody");
  if (!tbody) return;

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No expense records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(item => `
    <tr id="expense-row-${item.expense_id}">
      <td>${item.expense_date}</td>
      <td><span class="badge badge-info">${item.category}</span></td>
      <td>${item.description || '-'}</td>
      <td><span class="badge badge-warning">${item.payment_method}</span></td>
      <td style="font-weight: 700; color: var(--danger);">${formatCurrency(item.amount)}</td>
      <td>
        <div class="action-icons">
          <button class="action-btn edit-btn" onclick="openEditExpense(${item.expense_id})"><i class="fas fa-edit"></i></button>
          <button class="action-btn delete-btn" onclick="deleteExpense(${item.expense_id})"><i class="fas fa-trash-alt"></i></button>
        </div>
      </td>
    </tr>
  `).join("");
}

function applyExpenseFilters() {
  const selectedCat = document.getElementById("filter-category").value;
  if (!selectedCat) {
    renderExpensesTable(allExpenses);
  } else {
    const filtered = allExpenses.filter(e => e.category === selectedCat);
    renderExpensesTable(filtered);
  }
}

async function deleteExpense(id) {
  if (!confirm("Are you sure you want to delete this expense?")) return;

  try {
    const response = await fetch(`${API_BASE}/expenses/delete/${id}/`, {
      method: "DELETE"
    });
    const resData = await response.json();
    if (resData.success) {
      showAlert("Expense deleted", "success");
      loadExpenseHistory();
    } else {
      showAlert("Failed to delete expense", "danger");
    }
  } catch (err) {
    showAlert("Server communication error", "danger");
  }
}

async function openEditExpense(id) {
  const item = allExpenses.find(e => e.expense_id === id);
  if (!item) return;

  const row = document.getElementById(`expense-row-${id}`);
  if (!row) return;

  // Fetch categories for editing dropdown
  let catOptions = "";
  try {
    const catResponse = await fetch(`${API_BASE}/categories/`);
    const categories = await catResponse.json();
    catOptions = categories.map(c => `
      <option value="${c.category_name}" ${c.category_name === item.category ? 'selected' : ''}>${c.category_name}</option>
    `).join("");
  } catch (e) {
    catOptions = `<option value="${item.category}">${item.category}</option>`;
  }

  const payMethods = ["Cash", "UPI", "Debit Card", "Credit Card", "Net Banking"];
  const payOptions = payMethods.map(m => `
    <option value="${m}" ${m === item.payment_method ? 'selected' : ''}>${m}</option>
  `).join("");

  row.innerHTML = `
    <td><input type="date" class="form-control" id="edit-exp-date-${id}" value="${item.expense_date}"></td>
    <td><select class="form-control" id="edit-exp-cat-${id}">${catOptions}</select></td>
    <td><input type="text" class="form-control" id="edit-exp-desc-${id}" value="${item.description || ''}"></td>
    <td><select class="form-control" id="edit-exp-pay-${id}">${payOptions}</select></td>
    <td><input type="number" class="form-control" id="edit-exp-amount-${id}" value="${item.amount}"></td>
    <td>
      <div class="action-icons">
        <button class="action-btn edit-btn" onclick="saveEditExpense(${id})"><i class="fas fa-save"></i></button>
        <button class="action-btn delete-btn" onclick="loadExpenseHistory()"><i class="fas fa-times"></i></button>
      </div>
    </td>
  `;
}

async function saveEditExpense(id) {
  const user = getCurrentUser();
  const date = document.getElementById(`edit-exp-date-${id}`).value;
  const category = document.getElementById(`edit-exp-cat-${id}`).value;
  const desc = document.getElementById(`edit-exp-desc-${id}`).value;
  const payMethod = document.getElementById(`edit-exp-pay-${id}`).value;
  const amount = document.getElementById(`edit-exp-amount-${id}`).value;

  if (!date || !category || !payMethod || !amount) {
    showAlert("Please fill in all fields", "danger");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/expenses/update/${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_name: user.full_name,
        category: category,
        amount: amount,
        expense_date: date,
        payment_method: payMethod,
        description: desc
      })
    });

    const resData = await response.json();
    if (resData.success) {
      showAlert("Expense updated!", "success");
      loadExpenseHistory();
    } else {
      showAlert("Failed to update expense", "danger");
    }
  } catch (err) {
    showAlert("Server communication error", "danger");
  }
}

// --- Categories Page ---
let allCategories = [];
async function initCategoriesPage() {
  const form = document.getElementById("add-category-form");

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("category_name").value;
      const limit = document.getElementById("monthly_limit").value;
      const description = document.getElementById("description").value;

      try {
        const response = await fetch(`${API_BASE}/categories/add/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category_name: name,
            monthly_limit: limit,
            description: description
          })
        });

        const resData = await response.json();
        if (resData.success) {
          showAlert("Category created successfully!", "success");
          form.reset();
          loadCategories();
        } else {
          showAlert(resData.error || "Failed to create category", "danger");
        }
      } catch (err) {
        showAlert("Server connection error", "danger");
      }
    });
  }

  loadCategories();
}

async function loadCategories() {
  const tbody = document.getElementById("categories-tbody");
  if (!tbody) return;

  try {
    const response = await fetch(`${API_BASE}/categories/`);
    allCategories = await response.json();

    if (allCategories.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No categories created.</td></tr>`;
      return;
    }

    tbody.innerHTML = allCategories.map(cat => `
      <tr id="category-row-${cat.category_id}">
        <td>${cat.category_name}</td>
        <td>${cat.description || '-'}</td>
        <td style="font-weight: 700; color: var(--primary);">${formatCurrency(cat.monthly_limit)}</td>
        <td>
          <div class="action-icons">
            <button class="action-btn edit-btn" onclick="openEditCategory(${cat.category_id})"><i class="fas fa-edit"></i></button>
            <button class="action-btn delete-btn" onclick="deleteCategory(${cat.category_id})"><i class="fas fa-trash-alt"></i></button>
          </div>
        </td>
      </tr>
    `).join("");
  } catch (err) {
    showAlert("Failed to load categories", "danger");
  }
}

async function deleteCategory(id) {
  if (!confirm("Are you sure you want to delete this category?")) return;

  try {
    const response = await fetch(`${API_BASE}/categories/delete/${id}/`, {
      method: "DELETE"
    });
    const resData = await response.json();
    if (resData.success) {
      showAlert("Category deleted successfully", "success");
      loadCategories();
    } else {
      showAlert("Failed to delete category", "danger");
    }
  } catch (err) {
    showAlert("Server communication error", "danger");
  }
}

function openEditCategory(id) {
  const cat = allCategories.find(c => c.category_id === id);
  if (!cat) return;

  const row = document.getElementById(`category-row-${id}`);
  if (!row) return;

  row.innerHTML = `
    <td><input type="text" class="form-control" id="edit-cat-name-${id}" value="${cat.category_name}"></td>
    <td><input type="text" class="form-control" id="edit-cat-desc-${id}" value="${cat.description || ''}"></td>
    <td><input type="number" class="form-control" id="edit-cat-limit-${id}" value="${cat.monthly_limit}"></td>
    <td>
      <div class="action-icons">
        <button class="action-btn edit-btn" onclick="saveEditCategory(${id})"><i class="fas fa-save"></i></button>
        <button class="action-btn delete-btn" onclick="loadCategories()"><i class="fas fa-times"></i></button>
      </div>
    </td>
  `;
}

async function saveEditCategory(id) {
  const name = document.getElementById(`edit-cat-name-${id}`).value;
  const desc = document.getElementById(`edit-cat-desc-${id}`).value;
  const limit = document.getElementById(`edit-cat-limit-${id}`).value;

  if (!name || !limit) {
    showAlert("Name and Limit are required", "danger");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/categories/update/${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_name: name,
        monthly_limit: limit,
        description: desc
      })
    });

    const resData = await response.json();
    if (resData.success) {
      showAlert("Category updated successfully!", "success");
      loadCategories();
    } else {
      showAlert(resData.error || "Failed to update category", "danger");
    }
  } catch (err) {
    showAlert("Server communication error", "danger");
  }
}

// --- Budget Page ---
let allBudgets = [];
async function initBudgetPage() {
  const user = getCurrentUser();
  if (!user) return;

  const form = document.getElementById("add-budget-form");
  const fillBtn = document.getElementById("fill-totals-btn");

  if (fillBtn) {
    fillBtn.addEventListener("click", async () => {
      const monthInput = document.getElementById("month").value;
      if (!monthInput) {
        showAlert("Please select a month first", "warning");
        return;
      }
      
      // Auto fill income and expenses by querying user transactions
      try {
        const [incomes, expenses] = await Promise.all([
          fetch(`${API_BASE}/income/?user_name=${encodeURIComponent(user.full_name)}`).then(r => r.json()),
          fetch(`${API_BASE}/expenses/?user_name=${encodeURIComponent(user.full_name)}`).then(r => r.json())
        ]);

        // Filter by selected month
        // Format of month input is 'YYYY-MM', e.g. '2026-07'
        // Format of received_date and expense_date is 'YYYY-MM-DD'
        const filteredIncomes = incomes.filter(i => i.received_date.startsWith(monthInput));
        const filteredExpenses = expenses.filter(e => e.expense_date.startsWith(monthInput));

        const sumIncome = filteredIncomes.reduce((sum, i) => sum + i.amount, 0);
        const sumExpense = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

        document.getElementById("total_income").value = sumIncome;
        document.getElementById("total_expense").value = sumExpense;
        showAlert("Calculated sums filled successfully!", "success");
      } catch (err) {
        showAlert("Error pulling transaction history totals", "danger");
      }
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const monthSelect = document.getElementById("month").value; // Format: "YYYY-MM"
      
      // Convert "2026-07" to "July 2026" for nice display
      const [year, monthNum] = monthSelect.split("-");
      const dateObj = new Date(year, monthNum - 1);
      const niceMonth = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' });

      const income = document.getElementById("total_income").value;
      const expense = document.getElementById("total_expense").value;

      try {
        const response = await fetch(`${API_BASE}/budgets/add/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_name: user.full_name,
            month: niceMonth,
            total_income: income,
            total_expense: expense
          })
        });

        const resData = await response.json();
        if (resData.success) {
          showAlert("Budget set successfully!", "success");
          form.reset();
          loadBudgets();
        } else {
          showAlert("Failed to set budget", "danger");
        }
      } catch (err) {
        showAlert("Server connection error", "danger");
      }
    });
  }

  loadBudgets();
}

async function loadBudgets() {
  const user = getCurrentUser();
  if (!user) return;

  const tbody = document.getElementById("budget-tbody");
  if (!tbody) return;

  try {
    const response = await fetch(`${API_BASE}/budgets/?user_name=${encodeURIComponent(user.full_name)}`);
    allBudgets = await response.json();

    if (allBudgets.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No budgets configured.</td></tr>`;
      return;
    }

    tbody.innerHTML = allBudgets.map(b => {
      const isUnder = b.budget_status === "Under Budget";
      return `
        <tr id="budget-row-${b.budget_id}">
          <td>${b.month}</td>
          <td>${formatCurrency(b.total_income)}</td>
          <td>${formatCurrency(b.total_expense)}</td>
          <td style="font-weight: 700; color: ${b.savings >= 0 ? 'var(--success)' : 'var(--danger)'}">
            ${formatCurrency(b.savings)}
          </td>
          <td>
            <span class="budget-status-pill ${isUnder ? 'under' : 'over'}">
              ${b.budget_status}
            </span>
          </td>
          <td>
            <div class="action-icons">
              <button class="action-btn edit-btn" onclick="openEditBudget(${b.budget_id})"><i class="fas fa-edit"></i></button>
              <button class="action-btn delete-btn" onclick="deleteBudget(${b.budget_id})"><i class="fas fa-trash-alt"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  } catch (err) {
    showAlert("Failed to load budgets", "danger");
  }
}

async function deleteBudget(id) {
  if (!confirm("Are you sure you want to delete this budget plan?")) return;

  try {
    const response = await fetch(`${API_BASE}/budgets/delete/${id}/`, {
      method: "DELETE"
    });
    const resData = await response.json();
    if (resData.success) {
      showAlert("Budget deleted", "success");
      loadBudgets();
    } else {
      showAlert("Failed to delete budget", "danger");
    }
  } catch (err) {
    showAlert("Server communication error", "danger");
  }
}

function openEditBudget(id) {
  const budget = allBudgets.find(b => b.budget_id === id);
  if (!budget) return;

  const row = document.getElementById(`budget-row-${id}`);
  if (!row) return;

  row.innerHTML = `
    <td><input type="text" class="form-control" id="edit-bud-month-${id}" value="${budget.month}" readonly></td>
    <td><input type="number" class="form-control" id="edit-bud-income-${id}" value="${budget.total_income}"></td>
    <td><input type="number" class="form-control" id="edit-bud-expense-${id}" value="${budget.total_expense}"></td>
    <td colspan="2"><em style="color:var(--text-muted);">Recalculated upon saving</em></td>
    <td>
      <div class="action-icons">
        <button class="action-btn edit-btn" onclick="saveEditBudget(${id})"><i class="fas fa-save"></i></button>
        <button class="action-btn delete-btn" onclick="loadBudgets()"><i class="fas fa-times"></i></button>
      </div>
    </td>
  `;
}

async function saveEditBudget(id) {
  const user = getCurrentUser();
  const month = document.getElementById(`edit-bud-month-${id}`).value;
  const income = document.getElementById(`edit-bud-income-${id}`).value;
  const expense = document.getElementById(`edit-bud-expense-${id}`).value;

  if (!income || !expense) {
    showAlert("Income and Expense are required", "danger");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/budgets/update/${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_name: user.full_name,
        month: month,
        total_income: income,
        total_expense: expense
      })
    });

    const resData = await response.json();
    if (resData.success) {
      showAlert("Budget updated successfully!", "success");
      loadBudgets();
    } else {
      showAlert("Failed to update budget", "danger");
    }
  } catch (err) {
    showAlert("Server communication error", "danger");
  }
}
