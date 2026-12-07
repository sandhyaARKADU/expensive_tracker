// ======================================
// 1. BACKEND API CONFIGURATION
// ======================================

const API_BASE_URL = "http://127.0.0.1:8001";
const HISTORY_API_URL = `${API_BASE_URL}/history/`;
const CATEGORY_API_URL = `${API_BASE_URL}/categories/`;


// ======================================
// 2. GET HTML ELEMENTS
// ======================================

const filterForm = document.getElementById("filterForm");
const searchInput = document.getElementById("search");
const transactionTypeInput = document.getElementById("transactionType");
const categoryInput = document.getElementById("category");
const startDateInput = document.getElementById("startDate");
const endDateInput = document.getElementById("endDate");

const resetButton = document.getElementById("resetButton");
const message = document.getElementById("message");
const historyTableBody = document.getElementById("historyTableBody");


// ======================================
// 3. GET JWT ACCESS TOKEN
// ======================================

function getAccessToken() {
    return sessionStorage.getItem("access_token");
}


async function loadCategoryOptions() {
    const response = await fetch(CATEGORY_API_URL, {
        headers: {
            "Authorization": `Bearer ${getAccessToken()}`,
            "Accept": "application/json"
        }
    });

    if (!response.ok) {
        throw new Error("Unable to load categories for the history filter.");
    }

    const categories = await response.json();
    categoryInput.replaceChildren(new Option("All Categories", ""));

    categories.forEach(category => addCategoryOption(category.name));
}

function addCategoryOption(name) {
    const alreadyExists = Array.from(categoryInput.options)
        .some(option => option.value === name);

    if (!alreadyExists) {
        categoryInput.add(new Option(name, name));
    }
}


// ======================================
// 4. LOAD TRANSACTION HISTORY
// ======================================

async function loadTransactionHistory(filters = {}) {

    try {

        const token = getAccessToken();

        if (!token) {
            window.location.href = "../authentication/login.html";
            return;
        }

        // Show loading message
message.textContent = "Loading transactions...";

historyTableBody.innerHTML = `
    <tr>
        <td colspan="7">Please wait, loading transactions...</td>
    </tr>
`;

        // Create query parameters
        const queryParams = new URLSearchParams();

        Object.entries(filters).forEach(([key, value]) => {
            if (value) {
                queryParams.append(key, value);
            }
        });

        // Build API URL
        const url = queryParams.toString()
            ? `${HISTORY_API_URL}?${queryParams.toString()}`
            : HISTORY_API_URL;

        // Send GET request
        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        // Handle API errors
        if (response.status === 401) {
            sessionStorage.removeItem("access_token");
            window.location.href = "../authentication/login.html";
            return;
        }

        if (!response.ok) {
            throw new Error(data.detail || "Failed to load transaction history");
        }

        // Keep historical labels filterable even if their category was deleted.
        data.forEach(transaction => addCategoryOption(transaction.category));

        // Display transactions
        displayTransactions(data);

        message.textContent = data.length === 0
            ? "No transactions found."
            : `${data.length} transaction(s) found.`;

    } catch (error) {

        console.error("History API Error:", error);

        historyTableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load transactions.</td>
            </tr>
        `;

        message.textContent = error.message;
    }
}


// ======================================
// 5. DISPLAY TRANSACTIONS IN TABLE
// ======================================

function displayTransactions(transactions) {

    historyTableBody.innerHTML = "";

    if (!transactions.length) {
        historyTableBody.innerHTML = `
            <tr>
                <td colspan="7">No transactions found.</td>
            </tr>
        `;
        return;
    }

    transactions.forEach(transaction => {

        const row = document.createElement("tr");

// Identify transaction type
const transactionType = String(
    transaction.transaction_type || ""
).toLowerCase();

// Add CSS class based on transaction type
if (transactionType === "income") {
    row.classList.add("income-row");
} else if (transactionType === "expense") {
    row.classList.add("expense-row");
}

        const values = [
            transaction.id,
            transaction.title,
            `₹${Number(transaction.amount).toFixed(2)}`,
            transaction.category,
            transaction.transaction_type,
            transaction.expense_date,
            transaction.description || "-"
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            // Use textContent to safely display API data
            cell.textContent = value;

            row.appendChild(cell);
        });

        historyTableBody.appendChild(row);
    });
}


// ======================================
// 6. APPLY FILTERS
// ======================================

filterForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const filters = {
        search: searchInput.value.trim(),
        transaction_type: transactionTypeInput.value,
        category: categoryInput.value.trim(),
        start_date: startDateInput.value,
        end_date: endDateInput.value
    };

    if (
        filters.start_date &&
        filters.end_date &&
        filters.start_date > filters.end_date
    ) {
        message.textContent = "Start date cannot be after end date.";
        return;
    }

    loadTransactionHistory(filters);
});


// ======================================
// 7. RESET FILTERS
// ======================================

resetButton.addEventListener("click", function() {

    filterForm.reset();

    message.textContent = "";

    loadTransactionHistory();
});


// ======================================
// 8. LOAD HISTORY WHEN PAGE OPENS
// ======================================

document.addEventListener("DOMContentLoaded", function() {
    loadCategoryOptions()
        .catch(error => {
            console.error("History category filter error:", error);
            message.textContent = error.message;
        })
        .finally(loadTransactionHistory);
});
