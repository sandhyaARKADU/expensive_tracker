
// ==========================================
// 1. Backend API Configuration
// ==========================================

const API_BASE_URL = "http://127.0.0.1:8001";

const CATEGORY_API_URL = `${API_BASE_URL}/categories/`;

const ACCOUNT_API_URL = `${API_BASE_URL}/accounts/`;


// ==========================================
// 2. Get HTML Elements
// ==========================================

const expenseForm = document.getElementById("expenseForm");

const expenseList = document.getElementById("expenseList");

const message = document.getElementById("message");

const categorySelect = document.getElementById("category");

const accountSelect = document.getElementById("account");
const transactionTypeSelect = document.getElementById("transactionType");

const submitButton = document.getElementById("submitButton");

const cancelEditButton = document.getElementById("cancelEditButton");


// ==========================================
// 3. Edit Expense State
// ==========================================

let currentEditingExpenseId = null;


// ==========================================
// 4. Display Success or Error Messages
// ==========================================

function showMessage(text, type = "success") {

    message.textContent = text;

    message.style.color =
        type === "success" ? "green" : "red";
}


// ==========================================
// 5. Get Access Token
// ==========================================

function getAccessToken() {

    return sessionStorage.getItem("access_token");
}


// ==========================================
// 6. Load Categories from FastAPI
// ==========================================

async function loadCategories() {

    const token = getAccessToken();

    if (!token) {

        categorySelect.replaceChildren();

        const option = document.createElement("option");

        option.value = "";
        option.textContent = "Please login first";

        categorySelect.appendChild(option);

        return false;
    }

    try {

        // Send GET request to Categories API
        const response = await fetch(CATEGORY_API_URL, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }

        });


        // Handle expired login session
        if (response.status === 401) {

            categorySelect.replaceChildren();

            const option = document.createElement("option");

            option.value = "";
            option.textContent = "Session expired. Please login again.";

            categorySelect.appendChild(option);

            showMessage(
                "Your login session has expired.",
                "error"
            );

            return false;
        }


        if (!response.ok) {

            throw new Error("Unable to load categories.");

        }


        // Convert API response into JavaScript array
        const categories = await response.json();


        // Clear existing dropdown options
        categorySelect.replaceChildren();


        // Create default dropdown option
        const defaultOption = document.createElement("option");

        defaultOption.value = "";

        defaultOption.textContent = categories.length > 0
            ? "Select Category"
            : "No categories found. Create one first.";

        categorySelect.appendChild(defaultOption);


        // Display categories dynamically
        categories.forEach((category) => {

            const option = document.createElement("option");

            option.value = category.name;

            option.textContent = category.name;

            categorySelect.appendChild(option);

        });

        return true;


    } catch (error) {

        console.error("Load categories error:", error);

        categorySelect.replaceChildren();

        const option = document.createElement("option");

        option.value = "";
        option.textContent = "Unable to load categories";

        categorySelect.appendChild(option);

        showMessage(error.message, "error");

        return false;
    }
}


// ==========================================
// 7. Load All Expenses from FastAPI
// ==========================================


// ==========================================
// 7. Load Accounts from FastAPI
// ==========================================

async function loadAccounts() {

    const token = getAccessToken();

    // Check login session
    if (!token) {

        accountSelect.replaceChildren();

        const option = document.createElement("option");

        option.value = "";
        option.textContent = "Please login first";

        accountSelect.appendChild(option);

        return false;
    }

    try {

        // Send GET request to Accounts API
        const response = await fetch(ACCOUNT_API_URL, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }

        });

        // Handle expired session
        if (response.status === 401) {

            accountSelect.replaceChildren();

            const option = document.createElement("option");

            option.value = "";
            option.textContent = "Session expired. Please login again.";

            accountSelect.appendChild(option);

            showMessage(
                "Your login session has expired.",
                "error"
            );

            return false;
        }

        if (!response.ok) {

            throw new Error("Unable to load accounts.");

        }

        // Convert API response into JavaScript array
        const accounts = await response.json();

        // Clear existing dropdown options
        accountSelect.replaceChildren();

        // Create default option
        const defaultOption = document.createElement("option");

        defaultOption.value = "";

        defaultOption.textContent = "No account selected";

        accountSelect.appendChild(defaultOption);

        // Display accounts dynamically
        accounts.forEach((account) => {

            const option = document.createElement("option");

            option.value = account.id;

            option.textContent = account.name;

            accountSelect.appendChild(option);

        });

        return true;

    } catch (error) {

        console.error("Load accounts error:", error);

        accountSelect.replaceChildren();

        const option = document.createElement("option");

        option.value = "";
        option.textContent = "Unable to load accounts";

        accountSelect.appendChild(option);

        showMessage(error.message, "error");

        return false;
    }
}
async function loadExpenses() {

    const token = getAccessToken();

    if (!token) {

        expenseList.textContent =
            "Please login to view your expenses.";

        return;
    }

    try {

        const response = await fetch(
            `${API_BASE_URL}/expenses/`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                }
            }
        );


        if (response.status === 401) {

            expenseList.textContent =
                "Your login session has expired. Please login again.";

            return;
        }


        if (!response.ok) {

            throw new Error("Unable to load expenses.");

        }


        const expenses = await response.json();

        displayExpenses(expenses);


    } catch (error) {

        console.error("Load expenses error:", error);

        expenseList.textContent =
            "Something went wrong while loading expenses.";
    }
}


// ==========================================
// 8. Display All Expenses
// ==========================================

function displayExpenses(expenses) {

    expenseList.replaceChildren();

    if (expenses.length === 0) {

        expenseList.textContent = "No expenses found.";

        return;
    }


    expenses.forEach((expense) => {

        const expenseCard = document.createElement("div");

        expenseCard.style.border = "1px solid #ddd";

        expenseCard.style.padding = "15px";

        expenseCard.style.marginBottom = "12px";

        expenseCard.style.borderRadius = "8px";


        // Expense title
        const title = document.createElement("h3");

        title.textContent = expense.title;


        // Expense amount
        const amount = document.createElement("p");

        amount.textContent =
            `Amount: ₹${Number(expense.amount).toFixed(2)}`;

        const transactionType = document.createElement("p");
        transactionType.textContent =
            `Type: ${expense.transaction_type === "income" ? "Income" : "Expense"}`;


        // Expense category
        const category = document.createElement("p");

        category.textContent =
            `Category: ${expense.category}`;


        // Expense date
        const date = document.createElement("p");

        date.textContent =
            `Date: ${expense.expense_date}`;


        // Expense description
        const description = document.createElement("p");

        description.textContent =
            `Description: ${expense.description || "No description"}`;


        // Edit button
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {

            editExpense(expense.id);

        });


        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {

            deleteExpense(expense.id);

        });


        // Append elements to expense card
        expenseCard.append(
            title,
            transactionType,
            amount,
            category,
            date,
            description,
            editButton,
            deleteButton
        );


        expenseList.appendChild(expenseCard);

    });
}


// ==========================================
// 9. Edit an Existing Expense
// ==========================================

async function editExpense(expenseId) {
    const token = getAccessToken();

    if (!token) {
        showMessage("Please login before editing an expense.", "error");
        return;
    }

    try {
        showMessage("Loading the latest transaction…");

        // The list is only a display snapshot. Fetch the current record from the API.
        const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        });
        const expense = await response.json();

        if (!response.ok) {
            throw new Error(expense.detail || "Unable to load this transaction.");
        }

        currentEditingExpenseId = expense.id;
        document.getElementById("title").value = expense.title;
        document.getElementById("amount").value = expense.amount;
        transactionTypeSelect.value = expense.transaction_type || "expense";

        // Keep historical category labels available when a category was deleted.
        const categoryExists = Array.from(categorySelect.options)
            .some(option => option.value === expense.category);
        if (!categoryExists && expense.category) {
            categorySelect.add(new Option(
                `${expense.category} (Previously used)`,
                expense.category
            ));
        }
        categorySelect.value = expense.category;

        // Active accounts come from /accounts/. Preserve an already-linked account
        // even if it was deactivated after this transaction was created.
        const accountId = expense.account_id == null
            ? ""
            : String(expense.account_id);
        const accountExists = Array.from(accountSelect.options)
            .some(option => option.value === accountId);
        if (accountId && !accountExists) {
            accountSelect.add(new Option(
                `Previously used account (#${accountId})`,
                accountId
            ));
        }
        accountSelect.value = accountId;

        document.getElementById("expenseDate").value = expense.expense_date;
        document.getElementById("description").value = expense.description || "";
        submitButton.textContent = "Update Expense";
        cancelEditButton.style.display = "inline-block";
        showMessage("You are editing an expense.");

        expenseForm.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Load expense for editing error:", error);
        showMessage(error.message, "error");
    }
}


// ==========================================
// 10. Add or Update an Expense
// ==========================================

expenseForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const token = getAccessToken();

    if (!token) {

        showMessage(
            "Please login before continuing.",
            "error"
        );

        return;
    }


    // Collect form data
    const expenseData = {

        title: document.getElementById("title").value.trim(),

        amount: Number(
            document.getElementById("amount").value
        ),

        transaction_type: transactionTypeSelect.value,

        category: categorySelect.value,

        account_id: accountSelect.value
        ? Number(accountSelect.value)
        : null,


        expense_date:
            document.getElementById("expenseDate").value,

        description:
            document.getElementById("description").value.trim() || null

    };
    
    // Validate category selection
    if (!expenseData.category) {

        showMessage(
            "Please select a category.",
            "error"
        );

        return;
    }


    // Check Add or Update operation
    const isEditing = currentEditingExpenseId !== null;


    // Select API URL
    const url = isEditing
        ? `${API_BASE_URL}/expenses/${currentEditingExpenseId}`
        : `${API_BASE_URL}/expenses/`;


    // Select HTTP method
    const method = isEditing ? "PUT" : "POST";


    try {

        const response = await fetch(url, {

            method: method,

            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },

            body: JSON.stringify(expenseData)

        });


        const result = await response.json();


        if (response.status === 401) {

            showMessage(
                "Your session expired. Please login again.",
                "error"
            );

            return;
        }


        if (!response.ok) {

            throw new Error(
                result.detail || "Unable to save expense."
            );
        }


        // Display success message
        showMessage(
            isEditing
                ? "Expense updated successfully!"
                : "Expense added successfully!"
        );


        // Reset form
        resetExpenseForm();


        // Reload expense list
        await loadExpenses();

    } catch (error) {

        console.error("Save expense error:", error);

        showMessage(error.message, "error");

    }

});


// ==========================================
// 11. Delete an Existing Expense
// ==========================================

async function deleteExpense(expenseId) {

    const token = getAccessToken();

    if (!token) {

        showMessage(
            "Please login before deleting an expense.",
            "error"
        );

        return;
    }


    const confirmDelete = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmDelete) {

        return;
    }


    try {

        const response = await fetch(
            `${API_BASE_URL}/expenses/${expenseId}`,
            {

                method: "DELETE",

                headers: {
                    "Authorization": `Bearer ${token}`
                }

            }
        );


        if (response.status === 401) {

            showMessage(
                "Your session expired. Please login again.",
                "error"
            );

            return;
        }


        if (!response.ok) {

            throw new Error("Unable to delete expense.");

        }


        if (currentEditingExpenseId === expenseId) {

            resetExpenseForm();

        }


        showMessage("Expense deleted successfully!");

        await loadExpenses();


    } catch (error) {

        console.error("Delete expense error:", error);

        showMessage(error.message, "error");

    }
}


// ==========================================
// 12. Reset Expense Form
// ==========================================

function resetExpenseForm() {

    expenseForm.reset();

    currentEditingExpenseId = null;

    submitButton.textContent = "Add Expense";

    cancelEditButton.style.display = "none";

}


// ==========================================
// 13. Cancel Edit Functionality
// ==========================================

cancelEditButton.addEventListener("click", function () {

    resetExpenseForm();

    showMessage("Editing cancelled.", "error");

});


// ==========================================
// 14. Initialize Expense Page
// ==========================================

async function initializeExpensePage() {

    // First load categories
    const categoriesLoaded = await loadCategories();
    
    // Then load accounts
    await loadAccounts();

    // Then load expenses
    await loadExpenses();

    // Keep the form disabled if categories failed to load
    if (!categoriesLoaded) {

        categorySelect.disabled = true;

    } else {

        categorySelect.disabled = false;

    }

}


// Execute when page opens
initializeExpensePage();
