
// ==========================================
// 1. BACKEND API CONFIGURATION
// ==========================================

const API_URL = "http://127.0.0.1:8001";


// ==========================================
// 2. GET HTML ELEMENTS
// ==========================================

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const loginButton = document.getElementById("loginButton");


// ==========================================
// 3. CHECK HTML ELEMENTS
// ==========================================

if (!loginForm || !message || !loginButton) {
    console.error("Login form elements not found.");
}


// ==========================================
// 4. HANDLE LOGIN FORM SUBMISSION
// ==========================================

loginForm.addEventListener("submit", async function (event) {

    // Prevent page reload
    event.preventDefault();


    // ==========================================
    // 5. GET USER INPUT VALUES
    // ==========================================

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;


    // ==========================================
    // 6. CLEAR PREVIOUS MESSAGE
    // ==========================================

    message.textContent = "";
    message.className = "message";


    // ==========================================
    // 7. DISABLE LOGIN BUTTON
    // ==========================================

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";


    try {

        // ==========================================
        // 8. SEND LOGIN REQUEST TO FASTAPI
        // ==========================================

        const response = await fetch(`${API_URL}/auth/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });


        // ==========================================
        // 9. READ BACKEND RESPONSE
        // ==========================================

        const data = await response.json();


        // ==========================================
        // 10. CHECK LOGIN RESPONSE
        // ==========================================

        if (!response.ok) {

            throw new Error(
                data.detail || "Invalid email or password."
            );

        }


        // ==========================================
        // 11. CHECK ACCESS TOKEN
        // ==========================================

        if (!data.access_token) {

            throw new Error(
                "Access token was not received from backend."
            );

        }


        // ==========================================
        // 12. STORE JWT ACCESS TOKEN
        // ==========================================

        sessionStorage.setItem(
            "access_token",
            data.access_token
        );


        // ==========================================
        // 13. VERIFY TOKEN STORAGE
        // ==========================================

        const savedToken = sessionStorage.getItem("access_token");

        if (!savedToken) {

            throw new Error(
                "Unable to save login session."
            );

        }


        // ==========================================
        // 14. DISPLAY SUCCESS MESSAGE
        // ==========================================

        message.textContent = "Login successful!";
        message.className = "message success";


        // ==========================================
        // 15. RESET LOGIN FORM
        // ==========================================

        loginForm.reset();


        // ==========================================
        // 16. REDIRECT TO DASHBOARD
        // ==========================================

        console.log("Login successful.");
        console.log("Access token stored successfully.");
        console.log("Redirecting to Dashboard...");

        window.location.assign(
            "../dashboard/dashboard.html"
        );


    } catch (error) {


        // ==========================================
        // 17. HANDLE LOGIN ERRORS
        // ==========================================

        console.error("Login Error:", error);

        message.textContent = error.message;
        message.className = "message error";


    } finally {


        // ==========================================
        // 18. ENABLE LOGIN BUTTON
        // ==========================================

        loginButton.disabled = false;
        loginButton.textContent = "Login";

    }

});
