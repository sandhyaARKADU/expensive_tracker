
// ======================================
// 1. API CONFIGURATION
// ======================================

const API_BASE_URL = "http://127.0.0.1:8001";
const ACCOUNT_API = `${API_BASE_URL}/accounts/`;


// ======================================
// 2. GET HTML ELEMENTS
// ======================================

const accountForm = document.getElementById("accountForm");

const accountNameInput = document.getElementById("accountName");
const accountTypeInput = document.getElementById("accountType");
const openingBalanceInput = document.getElementById("openingBalance");
const currencyInput = document.getElementById("currency");

const accountList = document.getElementById("accountList");
const accountBalance = document.getElementById("accountBalance");
const message = document.getElementById("message");

const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");


// ======================================
// 3. EDIT STATE
// ======================================

let currentEditingAccountId = null;


// ======================================
// 4. GET JWT TOKEN
// ======================================

function getAccessToken() {
    return sessionStorage.getItem("access_token");
}


// ======================================
// 5. SHOW MESSAGE
// ======================================

function showMessage(text, isError = false) {

    message.textContent = text;

    message.style.color = isError
        ? "#dc2626"
        : "#16a34a";
}


// ======================================
// 6. LOAD ALL ACCOUNTS
// ======================================

async function loadAccounts() {

    const token = getAccessToken();

    if (!token) {
        accountList.textContent = "Please login first.";
        showMessage("Login required to view accounts.", true);
        return;
    }

    try {

        // Include archived accounts here so a duplicate-name conflict can be
        // resolved by reactivating the existing account.
        const response = await fetch(`${ACCOUNT_API}?include_inactive=true`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            accountList.textContent = "Session expired. Please login again.";
            showMessage("Your session has expired.", true);
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load accounts.");
        }

        const accounts = await response.json();

        displayAccounts(accounts);

    } catch (error) {

        console.error("Load accounts error:", error);

        accountList.textContent = "Unable to load accounts.";
        showMessage(error.message, true);
    }
}


// ======================================
// 7. DISPLAY ACCOUNTS
// ======================================

function displayAccounts(accounts) {

    accountList.innerHTML = "";

    if (accounts.length === 0) {
        accountList.textContent =
            "No active accounts found. Add your first account.";
        return;
    }

    accounts.forEach(account => {

        const card = document.createElement("div");
        card.className = "account-card";

        const name = document.createElement("h3");
        name.textContent = account.name;

        const type = document.createElement("p");
        type.textContent = `Account Type: ${account.account_type}`;

        const status = document.createElement("p");
        status.textContent = account.is_active ? "Status: Active" : "Status: Inactive";

        const opening = document.createElement("p");
        opening.textContent =
            `Opening Balance: ${account.currency} ${Number(account.opening_balance).toFixed(2)}`;

        const actions = document.createElement("div");
        actions.className = "account-actions";

        const balanceButton = document.createElement("button");
        balanceButton.type = "button";
        balanceButton.className = "balance-button";
        balanceButton.textContent = "View Balance";

        balanceButton.addEventListener("click", () => {
            viewAccountBalance(account.id);
        });

        actions.appendChild(balanceButton);

        if (account.is_active) {
            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "edit-button";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => editAccount(account.id));

            const deactivateButton = document.createElement("button");
            deactivateButton.type = "button";
            deactivateButton.className = "deactivate-button";
            deactivateButton.textContent = "Deactivate";
            deactivateButton.addEventListener("click", () => deactivateAccount(account.id));

            actions.append(editButton, deactivateButton);
        } else {
            const activateButton = document.createElement("button");
            activateButton.type = "button";
            activateButton.className = "activate-button";
            activateButton.textContent = "Reactivate";
            activateButton.addEventListener("click", () => activateAccount(account.id));
            actions.appendChild(activateButton);
        }

        card.appendChild(name);
        card.appendChild(type);
        card.appendChild(status);
        card.appendChild(opening);
        card.appendChild(actions);

        accountList.appendChild(card);
    });
}


// ======================================
// 8. CREATE ACCOUNT
// ======================================

async function createAccount(accountData, token) {

    const response = await fetch(ACCOUNT_API, {

        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },

        body: JSON.stringify(accountData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Unable to create account.");
    }

    return data;
}


// ======================================
// 9. UPDATE ACCOUNT
// ======================================

async function updateAccount(id, accountData, token) {

    const response = await fetch(`${ACCOUNT_API}${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },

        body: JSON.stringify(accountData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Unable to update account.");
    }

    return data;
}


// ======================================
// 10. EDIT ACCOUNT
// ======================================

async function editAccount(accountId) {
    const token = getAccessToken();

    if (!token) {
        showMessage("Please login before editing an account.", true);
        return;
    }

    // Clear any previous edit so a failed request cannot update the wrong row.
    resetAccountForm();
    submitButton.disabled = true;

    try {
        showMessage("Loading the latest account...");

        // Fetch the current record instead of trusting the list's browser copy.
        const response = await fetch(`${ACCOUNT_API}${accountId}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        });
        const account = await response.json();

        if (!response.ok) {
            throw new Error(account.detail || "Unable to load this account.");
        }

        currentEditingAccountId = account.id;
        accountNameInput.value = account.name;
        accountTypeInput.value = account.account_type;
        currencyInput.value = account.currency;

        // Opening balance is not editable in AccountUpdate schema.
        openingBalanceInput.disabled = true;
        openingBalanceInput.required = false;
        openingBalanceInput.value = account.opening_balance;

        formTitle.textContent = "Update Account";
        submitButton.textContent = "Update Account";
        cancelEditButton.style.display = "inline-block";
        showMessage(`You are editing: ${account.name}`);
        accountForm.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Load account for editing error:", error);
        showMessage(error.message, true);
    } finally {
        submitButton.disabled = false;
    }
}


// ======================================
// 11. VIEW ACCOUNT BALANCE
// ======================================

async function viewAccountBalance(accountId) {

    const token = getAccessToken();

    if (!token) {
        showMessage("Please login first.", true);
        return;
    }

    try {

        const response = await fetch(
            `${ACCOUNT_API}${accountId}/balance`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load account balance.");
        }

        accountBalance.innerHTML = "";

        const details = [
            ["Account Name", data.account_name],
            ["Opening Balance", data.opening_balance],
            ["Total Income", data.total_income],
            ["Total Expenses", data.total_expenses],
            ["Current Balance", data.current_balance],
            ["Currency", data.currency]
        ];

        details.forEach(([label, value]) => {

            const row = document.createElement("p");
            row.textContent = `${label}: ${value}`;

            accountBalance.appendChild(row);
        });

    } catch (error) {

        console.error("Account balance error:", error);
        accountBalance.textContent = error.message;
    }
}


// ======================================
// 12. DEACTIVATE ACCOUNT
// ======================================

async function deactivateAccount(accountId) {

    const confirmed = confirm(
        "Are you sure you want to deactivate this account?"
    );

    if (!confirmed) {
        return;
    }

    const token = getAccessToken();

    if (!token) {
        showMessage("Please login first.", true);
        return;
    }

    try {

        const response = await fetch(
            `${ACCOUNT_API}${accountId}/deactivate`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to deactivate account.");
        }

        showMessage("Account deactivated successfully!");

        resetAccountForm();

        await loadAccounts();

        accountBalance.textContent =
            "Select an account to view its balance.";

    } catch (error) {

        console.error("Deactivate account error:", error);
        showMessage(error.message, true);
    }
}


// ======================================
// 13. REACTIVATE ACCOUNT
// ======================================

async function activateAccount(accountId) {
    const token = getAccessToken();

    if (!token) {
        showMessage("Please login first.", true);
        return;
    }

    try {
        const response = await fetch(`${ACCOUNT_API}${accountId}/activate`, {
            method: "PATCH",
            headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to reactivate account.");
        }

        showMessage("Account reactivated successfully!");
        await loadAccounts();
    } catch (error) {
        console.error("Reactivate account error:", error);
        showMessage(error.message, true);
    }
}


// ======================================
// 14. RESET FORM
// ======================================

function resetAccountForm() {

    accountForm.reset();

    currentEditingAccountId = null;

    openingBalanceInput.disabled = false;
    openingBalanceInput.required = true;

    formTitle.textContent = "Add New Account";
    submitButton.textContent = "Add Account";

    cancelEditButton.style.display = "none";
}


// ======================================
// 15. FORM SUBMIT
// ======================================

accountForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const token = getAccessToken();

    if (!token) {
        showMessage("Please login first.", true);
        return;
    }

    const accountData = {

        name: accountNameInput.value.trim(),

        account_type: accountTypeInput.value,

        currency: currencyInput.value
    };

    if (currentEditingAccountId === null) {

        accountData.opening_balance =
            Number(openingBalanceInput.value);

    }

    if (!accountData.name) {
        showMessage("Account name is required.", true);
        return;
    }

    try {

        submitButton.disabled = true;

        if (currentEditingAccountId === null) {

            await createAccount(accountData, token);

            showMessage("Account created successfully!");

        } else {

            await updateAccount(
                currentEditingAccountId,
                accountData,
                token
            );

            showMessage("Account updated successfully!");
        }

        resetAccountForm();

        await loadAccounts();

    } catch (error) {

        console.error("Save account error:", error);
        showMessage(error.message, true);

    } finally {

        submitButton.disabled = false;
    }

});


// ======================================
// 16. CANCEL EDIT
// ======================================

cancelEditButton.addEventListener("click", function() {

    resetAccountForm();

    showMessage("Edit cancelled.");

});


// ======================================
// 17. INITIAL LOAD
// ======================================

loadAccounts();
