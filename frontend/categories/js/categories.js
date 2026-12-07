
// ======================================
// 1. API CONFIGURATION
// ======================================

const API_BASE_URL = "http://127.0.0.1:8001";

const CATEGORY_API = `${API_BASE_URL}/categories/`;


// ======================================
// 2. GET HTML ELEMENTS
// ======================================

const categoryForm = document.getElementById("categoryForm");
const categoryNameInput = document.getElementById("categoryName");

const categoryList = document.getElementById("categoryList");
const message = document.getElementById("message");

const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");


// ======================================
// 3. EDIT STATE
// ======================================

let currentEditingCategoryId = null;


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
// 6. LOAD ALL CATEGORIES
// ======================================

async function loadCategories() {

    const token = getAccessToken();

    if (!token) {
        categoryList.textContent = "Please login first.";
        showMessage("Login required to view categories.", true);
        return;
    }

    try {

        const response = await fetch(CATEGORY_API, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            categoryList.textContent = "Session expired. Please login again.";
            showMessage("Your session has expired.", true);
            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load categories");
        }

        const categories = await response.json();

        displayCategories(categories);

    } catch (error) {

        console.error("Load categories error:", error);

        categoryList.textContent = "Unable to load categories.";
        showMessage(error.message, true);
    }
}


// ======================================
// 7. DISPLAY CATEGORIES
// ======================================

function displayCategories(categories) {

    categoryList.innerHTML = "";

    if (categories.length === 0) {
        categoryList.textContent = "No categories found. Add your first category.";
        return;
    }

    categories.forEach(category => {

        const categoryCard = document.createElement("div");
        categoryCard.className = "category-card";

        const nameElement = document.createElement("p");
        nameElement.className = "category-name";
        nameElement.textContent = category.name;

        const actions = document.createElement("div");
        actions.className = "category-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editCategory(category.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteCategory(category.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        categoryCard.appendChild(nameElement);
        categoryCard.appendChild(actions);

        categoryList.appendChild(categoryCard);
    });
}


// ======================================
// 8. CREATE CATEGORY
// ======================================

async function createCategory(name, token) {

    const response = await fetch(CATEGORY_API, {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },

        body: JSON.stringify({
            name: name
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Unable to create category");
    }

    return data;
}


// ======================================
// 9. UPDATE CATEGORY
// ======================================

async function updateCategory(id, name, token) {

    const response = await fetch(`${CATEGORY_API}${id}`, {
        method: "PUT",

        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },

        body: JSON.stringify({
            name: name
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "Unable to update category");
    }

    return data;
}


// ======================================
// 10. EDIT CATEGORY
// ======================================

async function editCategory(categoryId) {
    const token = getAccessToken();

    if (!token) {
        showMessage("Please login before editing a category.", true);
        return;
    }

    // Clear any previous edit so a failed request cannot update the wrong row.
    resetCategoryForm();
    submitButton.disabled = true;

    try {
        showMessage("Loading the latest category...");

        // Fetch the current record instead of trusting the list's browser copy.
        const response = await fetch(`${CATEGORY_API}${categoryId}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        });
        const category = await response.json();

        if (!response.ok) {
            throw new Error(category.detail || "Unable to load this category.");
        }

        currentEditingCategoryId = category.id;
        categoryNameInput.value = category.name;
        formTitle.textContent = "Update Category";
        submitButton.textContent = "Update Category";
        cancelEditButton.style.display = "inline-block";
        showMessage(`You are editing: ${category.name}`);
        categoryForm.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error("Load category for editing error:", error);
        showMessage(error.message, true);
    } finally {
        submitButton.disabled = false;
    }
}


// ======================================
// 11. DELETE CATEGORY
// ======================================

async function deleteCategory(categoryId) {

    const confirmed = confirm(
        "Are you sure you want to delete this category?"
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
            `${CATEGORY_API}${categoryId}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.status === 401) {
            showMessage("Session expired. Please login again.", true);
            return;
        }

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || "Unable to delete category");
        }

        showMessage("Category deleted successfully!");

        await loadCategories();

    } catch (error) {

        console.error("Delete category error:", error);
        showMessage(error.message, true);
    }
}


// ======================================
// 12. RESET FORM
// ======================================

function resetCategoryForm() {

    categoryForm.reset();

    currentEditingCategoryId = null;

    formTitle.textContent = "Add New Category";
    submitButton.textContent = "Add Category";

    cancelEditButton.style.display = "none";
}


// ======================================
// 13. FORM SUBMIT
// ======================================

categoryForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = categoryNameInput.value.trim();

    const token = getAccessToken();

    if (!token) {
        showMessage("Please login first.", true);
        return;
    }

    if (!name) {
        showMessage("Category name is required.", true);
        return;
    }

    try {

        submitButton.disabled = true;

        if (currentEditingCategoryId === null) {

            await createCategory(name, token);

            showMessage("Category created successfully!");

        } else {

            await updateCategory(
                currentEditingCategoryId,
                name,
                token
            );

            showMessage("Category updated successfully!");
        }

        resetCategoryForm();

        await loadCategories();

    } catch (error) {

        console.error("Save category error:", error);
        showMessage(error.message, true);

    } finally {

        submitButton.disabled = false;
    }

});


// ======================================
// 14. CANCEL EDIT
// ======================================

cancelEditButton.addEventListener("click", function() {

    resetCategoryForm();

    showMessage("Edit cancelled.");

});


// ======================================
// 15. INITIAL LOAD
// ======================================

loadCategories();
