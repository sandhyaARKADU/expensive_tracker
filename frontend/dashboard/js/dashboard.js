
// ==========================================
// 1. API CONFIGURATION
// ==========================================

const API_BASE_URL = "http://127.0.0.1:8001";

const SUMMARY_API = `${API_BASE_URL}/dashboard/summary`;
const RECENT_API = `${API_BASE_URL}/dashboard/recent-transactions`;
const CATEGORY_API = `${API_BASE_URL}/dashboard/category-summary`;
const MONTHLY_API = `${API_BASE_URL}/dashboard/monthly-summary`;


// ==========================================
// 2. GET JWT TOKEN
// ==========================================

const token = sessionStorage.getItem("access_token");


// ==========================================
// 3. COMMON API REQUEST FUNCTION
// ==========================================

async function fetchDashboardData(url) {

    if (!token) {
        throw new Error("Please login first.");
    }

    const response = await fetch(url, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (response.status === 401) {
        sessionStorage.removeItem("access_token");
        window.location.href = "../authentication/login.html";
        throw new Error("Session expired. Please login again.");
    }

    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    return await response.json();
}


// ==========================================
// 4. FORMAT CURRENCY
// ==========================================

function formatCurrency(amount) {

    return Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    });

}


// ==========================================
// 5. LOAD DASHBOARD SUMMARY
// ==========================================

async function loadDashboardSummary() {

    try {

        const data = await fetchDashboardData(SUMMARY_API);

        document.getElementById("totalIncome").textContent =
            formatCurrency(data.total_income);

        document.getElementById("totalExpenses").textContent =
            formatCurrency(data.total_expenses);

        document.getElementById("openingBalance").textContent =
            formatCurrency(data.opening_balance);

        document.getElementById("currentBalance").textContent =
            formatCurrency(data.balance);

    } catch (error) {

        console.error("Summary Error:", error);

        document.getElementById("totalIncome").textContent = "Unavailable";
        document.getElementById("totalExpenses").textContent = "Unavailable";
        document.getElementById("openingBalance").textContent = "Unavailable";
        document.getElementById("currentBalance").textContent = "Unavailable";

    }

}


// ==========================================
// 6. LOAD RECENT TRANSACTIONS
// ==========================================

async function loadRecentTransactions() {

    const tableBody = document.getElementById("recentTransactions");

    try {

        const transactions = await fetchDashboardData(RECENT_API);

        tableBody.innerHTML = "";

        if (transactions.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">No transactions found.</td>
                </tr>
            `;

            return;
        }

        transactions.forEach(transaction => {

            const row = document.createElement("tr");

            const values = [
                transaction.title,
                transaction.category,
                transaction.transaction_type,
                formatCurrency(transaction.amount),
                transaction.expense_date
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Recent Transactions Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">Unable to load transactions.</td>
            </tr>
        `;

    }

}


// ==========================================
// 7. LOAD CATEGORY SUMMARY
// ==========================================

async function loadCategorySummary() {

    const categoryContainer = document.getElementById("categorySummary");

    try {

        const categories = await fetchDashboardData(CATEGORY_API);

        categoryContainer.innerHTML = "";

        if (categories.length === 0) {

            categoryContainer.textContent = "No expense categories found.";

            return;
        }

        categories.forEach(item => {

            const categoryItem = document.createElement("div");

            categoryItem.className = "category-item";

            const categoryName = document.createElement("span");

            categoryName.textContent = item.category;

            const categoryAmount = document.createElement("strong");

            categoryAmount.textContent = formatCurrency(item.total_amount);

            categoryItem.appendChild(categoryName);

            categoryItem.appendChild(categoryAmount);

            categoryContainer.appendChild(categoryItem);

        });

    } catch (error) {

        console.error("Category Summary Error:", error);

        categoryContainer.textContent = "Unable to load category summary.";

    }

}


// ==========================================
// 8. LOAD MONTHLY SUMMARY
// ==========================================

async function loadMonthlySummary() {

    const tableBody = document.getElementById("monthlySummary");

    try {

        const monthlyData = await fetchDashboardData(MONTHLY_API);

        tableBody.innerHTML = "";

        if (monthlyData.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="3">No monthly data found.</td>
                </tr>
            `;

            return;
        }

        monthlyData.forEach(item => {

            const row = document.createElement("tr");

            const monthCell = document.createElement("td");
            monthCell.textContent = item.month;

            const incomeCell = document.createElement("td");
            incomeCell.textContent = formatCurrency(item.total_income);

            const expenseCell = document.createElement("td");
            expenseCell.textContent = formatCurrency(item.total_expenses);

            row.appendChild(monthCell);
            row.appendChild(incomeCell);
            row.appendChild(expenseCell);

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Monthly Summary Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="3">Unable to load monthly summary.</td>
            </tr>
        `;

    }

}


// ==========================================
// 9. LOGOUT
// ==========================================

// ==========================================
// 10. INITIALIZE DASHBOARD
// ==========================================

async function initializeDashboard() {

    await Promise.all([
        loadDashboardSummary(),
        loadRecentTransactions(),
        loadCategorySummary(),
        loadMonthlySummary()
    ]);

}

initializeDashboard();
