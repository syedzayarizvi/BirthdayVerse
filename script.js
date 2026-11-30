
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

// Friend Login Verification
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document
        .getElementById("username")
        .value.trim();

    const password = passwordInput.value;

    if (!name || !password) {

        message.textContent = "Please enter your details!";
        message.style.color = "#ff7777";

        return;
    }

    // Get registered friends
    const friends = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    
// Get Friend ID from Unique Birthday Link
const targetFriend = JSON.parse(
    sessionStorage.getItem("birthdayVerseTargetFriend") || "null"
);

// Find matching friend
const matchedFriend = friends.find(function(friend) {

    const correctFriend =
        targetFriend
            ? String(friend.id) === String(targetFriend.id)
            : friend.name.trim().toLowerCase() === name.toLowerCase();

    return (
        correctFriend &&
        friend.name.trim().toLowerCase() === name.toLowerCase() &&
        friend.password === password
    );

});


    // Invalid Login
    if (!matchedFriend) {

        message.textContent =
            "Incorrect name or password! Try again. ❌";

        message.style.color = "#ff7777";

        return;
    }

    // Successful Login
    submitButton.disabled = true;

    submitButton.textContent =
        "Preparing Your Surprise... 🎁";

    message.textContent =
        "Welcome, " + matchedFriend.name + "! 🎉";

    message.style.color = "#a7ffbd";

    // Store logged-in friend details
    sessionStorage.setItem(
        "birthdayVerseLoggedFriend",
        JSON.stringify({
            id: matchedFriend.id,
            name: matchedFriend.name,
            message: matchedFriend.message
            })
    );

    // Next page will be created in the next step
    setTimeout(function() {

        window.location.href = "quiz.html";

    }, 1500);

});
