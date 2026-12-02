
const adminForm = document.getElementById("adminLoginForm");

adminForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;

    const message = document.getElementById("adminMessage");

    message.textContent = "Logging in...";
    message.style.color = "#c6a7ff";

    try {
        const response = await fetch("https://birthdayverse-4y8q.onrender.com/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        sessionStorage.setItem("birthdayVerseAdminToken", data.token);

        message.textContent = "Admin login successful! 🎉";
        message.style.color = "#4ade80";

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 1000);

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#ff6b6b";
    }

});
// Admin Password Show / Hide
const toggleAdminPassword = document.getElementById("toggleAdminPassword");
const adminPasswordInput = document.getElementById("adminPassword");

toggleAdminPassword.addEventListener("click", function() {

    if (adminPasswordInput.type === "password") {
        adminPasswordInput.type = "text";
        toggleAdminPassword.textContent = "🙈";
    } else {
        adminPasswordInput.type = "password";
        toggleAdminPassword.textContent = "👁️";
    }

});