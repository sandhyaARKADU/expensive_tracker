
// 1. Backend API URL
const API_URL = "http://127.0.0.1:8001";

// 2. Get HTML elements
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");
const registerButton = document.getElementById("registerButton");

// 3. Listen for form submission
registerForm.addEventListener("submit", async function (event) {

    // Prevent default page reload
    event.preventDefault();

    // 4. Get input values
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // 5. Clear previous message
    message.textContent = "";
    message.className = "message";

    // 6. Disable button during request
    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    try {

        // 7. Send registration request to FastAPI
        const response = await fetch(`${API_URL}/auth/register`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })

        });

        // 8. Read backend response
        const data = await response.json();

        // 9. Handle error response
        if (!response.ok) {
            throw new Error(
                data.detail || "Registration failed"
            );
        }

        // 10. Display success message
        message.textContent = "Account created successfully! Please login.";
        message.className = "message success";

        // 11. Reset form
        registerForm.reset();

    } catch (error) {

        // 12. Display error message
        message.textContent = error.message;
        message.className = "message error";

    } finally {

        // 13. Enable button again
        registerButton.disabled = false;
        registerButton.textContent = "Create Account";

    }

});
