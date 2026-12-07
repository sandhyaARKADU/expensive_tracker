
// ======================================
// 1. BACKEND API CONFIGURATION
// ======================================

const API_URL = "http://127.0.0.1:8001";


// ======================================
// 2. GET AUTHENTICATION TOKEN
// ======================================

const token = sessionStorage.getItem("access_token");


// ======================================
// 3. GET HTML ELEMENTS
// ======================================

const totalIncomeElement =
    document.getElementById("totalIncome");

const totalExpensesElement =
    document.getElementById("totalExpenses");

const currentBalanceElement =
    document.getElementById("currentBalance");

const dailyReportBody =
    document.getElementById("dailyReportBody");

const monthlyReportBody =
    document.getElementById("monthlyReportBody");

const categoryReportBody =
    document.getElementById("categoryReportBody");


// ======================================
// 4. FORMAT CURRENCY
// ======================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(Number(amount || 0));
}

function appendReportCells(row, values) {
    values.forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });
}


// ======================================
// 5. FETCH REPORT DATA
// ======================================

async function fetchReport(endpoint) {

    const response = await fetch(
        `${API_URL}/reports/${endpoint}`,
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        }
    );

    const data = await response.json();

    if (response.status === 401) {
        sessionStorage.removeItem("access_token");

        window.location.href =
            "../authentication/login.html";

        throw new Error("Session expired. Please log in again.");
    }

    if (!response.ok) {
        throw new Error(
            data.detail || `Failed to load ${endpoint} report`
        );
    }

    return data;
}


// ======================================
// 6. LOAD SUMMARY REPORT
// ======================================

async function loadSummaryReport() {

    const data = await fetchReport("summary");

    totalIncomeElement.textContent =
        formatCurrency(data.total_income);

    totalExpensesElement.textContent =
        formatCurrency(data.total_expenses);

    currentBalanceElement.textContent =
        formatCurrency(data.balance);
}


// ======================================
// 7. LOAD DAILY REPORT
// ======================================

async function loadDailyReport() {

    const data = await fetchReport("daily");

    dailyReportBody.innerHTML = "";

    if (data.length === 0) {

        dailyReportBody.innerHTML = `
            <tr>
                <td colspan="3">No daily records found.</td>
            </tr>
        `;

        return;
    }

    data.forEach(report => {

        const row = document.createElement("tr");

        appendReportCells(row, [
            report.report_date,
            formatCurrency(report.total_income),
            formatCurrency(report.total_expenses)
        ]);

        dailyReportBody.appendChild(row);
    });
}


// ======================================
// 8. LOAD MONTHLY REPORT
// ======================================

async function loadMonthlyReport() {

    const data = await fetchReport("monthly");

    monthlyReportBody.innerHTML = "";

    if (data.length === 0) {

        monthlyReportBody.innerHTML = `
            <tr>
                <td colspan="3">No monthly records found.</td>
            </tr>
        `;

        return;
    }

    data.forEach(report => {

        const row = document.createElement("tr");

        appendReportCells(row, [
            report.month,
            formatCurrency(report.total_income),
            formatCurrency(report.total_expenses)
        ]);

        monthlyReportBody.appendChild(row);
    });
}


// ======================================
// 9. LOAD CATEGORY REPORT
// ======================================

async function loadCategoryReport() {

    const data = await fetchReport("category");

    categoryReportBody.innerHTML = "";

    if (data.length === 0) {

        categoryReportBody.innerHTML = `
            <tr>
                <td colspan="2">No category records found.</td>
            </tr>
        `;

        return;
    }

    data.forEach(report => {

        const row = document.createElement("tr");

        appendReportCells(row, [
            report.category,
            formatCurrency(report.total_amount)
        ]);

        categoryReportBody.appendChild(row);
    });
}


// ======================================
// 10. LOAD ALL REPORTS
// ======================================

async function loadAllReports() {

    if (!token) {

        window.location.href =
            "../authentication/login.html";

        return;
    }

    try {

        await Promise.all([
            loadSummaryReport(),
            loadDailyReport(),
            loadMonthlyReport(),
            loadCategoryReport()
        ]);

        console.log("All Reports loaded successfully");

    } catch (error) {

        console.error("Reports Error:", error);

        alert(error.message);
    }
}


// ======================================
// 11. INITIALIZE REPORTS PAGE
// ======================================

document.addEventListener(
    "DOMContentLoaded",
    loadAllReports
);
