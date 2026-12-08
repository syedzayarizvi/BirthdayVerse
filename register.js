
const API_URL = "https://birthdayverse-4y8q.onrender.com/api/admin";

// Show / Hide Create Password
document.getElementById("togglePassword").addEventListener("click", () => {
    const passwordInput = document.getElementById("password");
    const button = document.getElementById("togglePassword");

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        button.textContent = "🙈";
    } else {
        passwordInput.type = "password";
        button.textContent = "👁️";
    }
});

// Show / Hide Confirm Password
document.getElementById("toggleConfirmPassword").addEventListener("click", () => {
    const passwordInput = document.getElementById("confirmPassword");
    const button = document.getElementById("toggleConfirmPassword");

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        button.textContent = "🙈";
    } else {
        passwordInput.type = "password";
        button.textContent = "👁️";
    }
});


const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    registerMessage.style.color = "red";

    if (!username || !password || !confirmPassword) {
        registerMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (password !== confirmPassword) {
        registerMessage.textContent = "Passwords do not match.";
        return;
    }

    const passwordPattern =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordPattern.test(password)) {
        registerMessage.textContent =
            "Password must have 8 characters, uppercase, lowercase, number and special character.";
        return;
    }

    const submitButton = registerForm.querySelector("button[type='submit']");
    submitButton.disabled = true;
    submitButton.textContent = "Creating Account...";

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed.");
        }

        registerMessage.style.color = "green";
        registerMessage.textContent =
            "Account created successfully! Redirecting to Admin Login...";

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "admin.html";
        }, 2000);

    } catch (error) {
        registerMessage.style.color = "red";
        registerMessage.textContent =
            error.message || "Unable to connect to server.";

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Create Account 🚀";
    }
});
