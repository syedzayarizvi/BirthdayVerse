
// ===================================
// BirthdayVerse - Friend Login System
// ===================================

const form = document.getElementById("loginForm");
const message = document.getElementById("message");

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

const submitButton = form.querySelector(
    'button[type="submit"]'
);

// Local Storage Key
const STORAGE_KEY = "birthdayVerseFriends";

// Password Show / Hide
togglePassword.addEventListener("click", function() {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        togglePassword.textContent = "🙈";

    } else {

        passwordInput.type = "password";
        togglePassword.textContent = "👁️";

    }

});


// Backend Friend Login
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document
        .getElementById("username")
        .value.trim();

    const password = passwordInput.value;
    const params = new URLSearchParams(window.location.search);
const urlFriendId = params.get("id");

if (urlFriendId) {
    sessionStorage.setItem("birthdayVerseTargetFriend", urlFriendId);
}

const friendId = sessionStorage.getItem("birthdayVerseTargetFriend");
if (!friendId) {
    message.textContent = "Please open your personal Birthday Link!";
    message.style.color = "#ff7777";
    return;
}

    if (!name || !password) {
        message.textContent = "Please enter your details!";
        message.style.color = "#ff7777";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Checking Details...";

    try {
        const response = await fetch("https://birthdayverse-4y8q.onrender.com/api/friends/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                name,
                password,
                friendId: friendId
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Incorrect name or password!"
            );
        }

        // Store Friend JWT Token
        sessionStorage.setItem(
            "birthdayVerseFriendToken",
            data.token
        );
        sessionStorage.removeItem("birthdayVerseTargetFriend");

        // Store logged-in Friend Details
        sessionStorage.setItem(
            "birthdayVerseLoggedFriend",
            JSON.stringify(data.friend)
        );

        message.textContent = "Welcome, " + data.friend.name + "! 🎉";
        message.style.color = "#a7ffbd";

        submitButton.textContent = "Preparing Your Surprise... 🎁";

        setTimeout(function() {
            window.location.href = "quiz.html";
        }, 1500);

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "#ff7777";

        submitButton.disabled = false;
        submitButton.textContent = "Login";
    }

});

