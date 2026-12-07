(() => {
    const appRoot = new URL("../", document.currentScript.src);
    const loginUrl = new URL("authentication/login.html", appRoot).href;

    function sendToLogin() {
        sessionStorage.removeItem("access_token");
        window.location.replace(loginUrl);
    }

    if (!sessionStorage.getItem("access_token")) {
        sendToLogin();
        return;
    }

    // Do not let browser back navigation reopen a protected page after logout.
    window.addEventListener("pageshow", () => {
        if (!sessionStorage.getItem("access_token")) {
            sendToLogin();
        }
    });

    document.addEventListener("click", event => {
        const logoutLink = event.target.closest("[data-logout]");
        if (!logoutLink) return;

        event.preventDefault();
        sendToLogin();
    });

    // Expired or revoked tokens end the local session consistently on every page.
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (...args) => {
        const response = await nativeFetch(...args);
        if (response.status === 401 && sessionStorage.getItem("access_token")) {
            sendToLogin();
        }
        return response;
    };
})();
