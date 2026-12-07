
// ===================================
// BirthdayVerse - Admin Dashboard
// Add, Edit & Delete Friend
// ===================================

const addFriendBtn = document.getElementById("addFriendBtn");
const logoutBtn = document.getElementById("logoutBtn");

const friendModal = document.getElementById("friendModal");
const closeModal = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");

const friendForm = document.getElementById("friendForm");
const friendGrid = document.getElementById("friendGrid");

// Input fields
const friendName = document.getElementById("friendName");
const friendBirthday = document.getElementById("friendBirthday");
const friendPassword = document.getElementById("friendPassword");
const friendMessage = document.getElementById("friendMessage");

// Custom Quiz Questions
const questionsContainer = document.getElementById("questionsContainer");
const addQuestionBtn = document.getElementById("addQuestionBtn");

let quizQuestions = [];


// Add a New Quiz Question
function addQuizQuestion(questionData = {}) {

    const questionNumber = quizQuestions.length + 1;

    const questionCard = document.createElement("div");
    questionCard.className = "question-card";

    questionCard.innerHTML = `
        <h4>Question ${questionNumber}</h4>

        <label>Question</label>
        <input
            type="text"
            class="quiz-question"
            placeholder="Enter your question"
            value="${escapeHTML(questionData.question || "")}"
            required
        >

        <label>Option 1</label>
        <input type="text" class="quiz-option" required>

        <label>Option 2</label>
        <input type="text" class="quiz-option" required>

        <label>Option 3</label>
        <input type="text" class="quiz-option" required>

        <label>Option 4</label>
        <input type="text" class="quiz-option" required>

        <label>Correct Answer</label>
        <select class="quiz-answer" required>
            <option value="">Select Correct Answer</option>
        </select>

        <button type="button" class="remove-question-btn">
            🗑️ Remove Question
        </button>
    `;

    const optionInputs = questionCard.querySelectorAll(".quiz-option");
    const answerSelect = questionCard.querySelector(".quiz-answer");

    optionInputs.forEach(function(input, index) {
        input.value = questionData.options?.[index] || "";

        input.addEventListener("input", updateAnswers);
    });

    function updateAnswers() {
        const previousAnswer = answerSelect.value;

        answerSelect.innerHTML =
            '<option value="">Select Correct Answer</option>';

        optionInputs.forEach(function(input) {
            const option = input.value.trim();

            if (option) {
                const optionElement = document.createElement("option");
                optionElement.value = option;
                optionElement.textContent = option;
                answerSelect.appendChild(optionElement);
            }
        });

        if ([...answerSelect.options].some(
            option => option.value === previousAnswer
        )) {
            answerSelect.value = previousAnswer;
        }
    }

    updateAnswers();

    if (questionData.answer) {
        answerSelect.value = questionData.answer;
    }

    questionCard.querySelector(".remove-question-btn")
        .addEventListener("click", function() {
            questionCard.remove();
            updateQuestionNumbers();
        });

    questionsContainer.appendChild(questionCard);

    updateQuestionNumbers();
}


// Update Question Numbers
function updateQuestionNumbers() {

    const cards = questionsContainer.querySelectorAll(".question-card");

    cards.forEach(function(card, index) {
        card.querySelector("h4").textContent =
            "Question " + (index + 1);
    });
}


// Escape HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}


// Add Question Button
addQuestionBtn.addEventListener("click", function() {
    addQuizQuestion();
});


// Birthday Music Preview
const friendMusic = document.getElementById("friendMusic");
const previewMusicBtn = document.getElementById("previewMusicBtn");

const musicFiles = {
    classic: "assets/music/classic.mp3",
    piano: "assets/music/piano.mp3",
    party: "assets/music/party.mp3",
    cheerful: "assets/music/cheerful.mp3"
};

let previewAudio = null;
let isPreviewPlaying = false;

// Play / Stop Music
previewMusicBtn.addEventListener("click", function() {

    if (isPreviewPlaying && previewAudio) {
        previewAudio.pause();
        previewAudio.currentTime = 0;
        previewAudio = null;
        isPreviewPlaying = false;

        previewMusicBtn.textContent = "▶️ Preview Music";
        return;
    }

    const selectedMusic = friendMusic.value;

    if (selectedMusic === "none") {
        alert("No Music is selected!");
        return;
    }

    previewAudio = new Audio(musicFiles[selectedMusic]);
    previewAudio.loop = true;

    previewAudio.play().then(function() {
        isPreviewPlaying = true;
        previewMusicBtn.textContent = "⏸️ Stop Preview";
    }).catch(function(error) {
        console.error("Music Preview Error:", error);
        alert("Unable to play music. Please try again.");
    });

});

// Backend Authentication
const API_URL = "https://birthdayverse-4y8q.onrender.com/api";
const adminToken = sessionStorage.getItem("birthdayVerseAdminToken");

if (!adminToken) {
    window.location.href = "admin.html";
}

let friends = [];

// Edit mode
let editingFriendId = null;

// Submit button
const submitBtn = friendForm.querySelector(
    'button[type="submit"], input[type="submit"]'
);

const originalButtonText = submitBtn
    ? submitBtn.textContent
    : "";


// Load Friends from Backend
async function loadFriends() {

    try {
        const response = await fetch(`${API_URL}/friends`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${adminToken}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load friends");
        }

        friends = await response.json();

        displayFriends();

    } catch (error) {
        console.error("Error:", error);
        alert("Unable to load friends from server!");
    }
}


// Open Add Friend Modal
addFriendBtn.addEventListener("click", function() {

    editingFriendId = null;

    friendForm.reset();

    questionsContainer.innerHTML = "";
    quizQuestions = [];

    if (submitBtn) {
        submitBtn.textContent = "Add Friend";
    }

    friendModal.style.display = "flex";
});

// Close Modal
function closeFriendModal() {

    // Stop Music Preview
    if (previewAudio) {
        previewAudio.pause();
        previewAudio.currentTime = 0;
        previewAudio = null;
    }

    isPreviewPlaying = false;
    previewMusicBtn.textContent = "▶️ Preview Music";

    friendModal.style.display = "none";

    friendForm.reset();
    questionsContainer.innerHTML = "";
    quizQuestions = [];

    editingFriendId = null;

    if (submitBtn) {
        submitBtn.textContent = originalButtonText;
    }
}

closeModal.addEventListener("click", closeFriendModal);
cancelBtn.addEventListener("click", closeFriendModal);

// Close outside modal
friendModal.addEventListener("click", function(event) {

    if (event.target === friendModal) {
        closeFriendModal();
    }

});



// Add or Update Friend through Backend
friendForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = friendName.value.trim();
    const birthday = friendBirthday.value;
    const password = friendPassword.value;
    const message = friendMessage.value.trim();
    const music = friendMusic.value;


// Collect Custom Quiz Questions
const questionCards = questionsContainer.querySelectorAll(".question-card");

const questions = [];

for (const card of questionCards) {

    const question = card.querySelector(".quiz-question").value.trim();

    const options = Array.from(
        card.querySelectorAll(".quiz-option")
    ).map(input => input.value.trim());

    const answer = card.querySelector(".quiz-answer").value;

    if (
        !question ||
        options.length !== 4 ||
        options.some(option => !option) ||
        !answer ||
        !options.includes(answer)
    ) {
        alert("Please complete all fields and select a correct answer for every question.");
        return;
    }

    questions.push({
        question,
        options,
        answer
    });
}


    if (!name || !birthday || !message) {
        alert("Please fill all the details!");
        return;
    }

    if (editingFriendId === null && !password) {
        alert("Please enter a password!");
        return;
    }

    if (editingFriendId === null && password.length < 8) {
        alert("Password must be at least 8 characters!");
        return;
    }

    try {
        const isEditing = editingFriendId !== null;

        const response = await fetch(
            isEditing
                ? `${API_URL}/friends/${editingFriendId}`
                : `${API_URL}/friends/register`,
            {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
               body: JSON.stringify({
    name,
    birthday,
    message,
    music,
    questions,
    ...(isEditing ? {} : { password })
})
            }
        );

        const data = await response.json();

       if (response.status === 401) {
    sessionStorage.removeItem("birthdayVerseAdminToken");
    alert("Your session has expired. Please login again.");
    window.location.href = "admin.html";
    return;
}

if (!response.ok) {
    throw new Error("Unable to load friends");
}

        alert(isEditing
            ? "Friend updated successfully! 🎉"
            : "Friend added successfully! 🎉"
        );

        await loadFriends();
        closeFriendModal();

    } catch (error) {
        alert(error.message);
    }

});



// Display Friends
function displayFriends() {

    friendGrid.innerHTML = "";

    if (friends.length === 0) {

        friendGrid.innerHTML = `
            <div class="empty-state">
                <div>🎂</div>
                <h3>No Friends Added Yet</h3>
                <p>Add your first friend to create a birthday surprise!</p>
            </div>
        `;

    }

    friends.forEach(function(friend) {

        const card = document.createElement("div");
        card.className = "stat-card friend-card";

        const nameHeading = document.createElement("h3");
        nameHeading.textContent = "🎂 " + friend.name;

        const birthdayText = document.createElement("p");
        const formattedBirthday = new Date(friend.birthday).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
});

birthdayText.textContent = "Birthday: " + formattedBirthday;
const musicText = document.createElement("p");

const musicNames = {
    classic: "🎂 Classic Birthday",
    piano: "🎹 Soft Piano",
    party: "🎉 Party Celebration",
    cheerful: "😊 Cheerful Music",
    none: "🔇 No Music"
};

musicText.textContent = "Music: " + (musicNames[friend.music] || "🎂 Classic Birthday");

        const messageText = document.createElement("p");
        messageText.textContent = friend.message;

        messageText.style.fontSize = "14px";
        messageText.style.marginTop = "12px";

        // Action buttons
        const actionDiv = document.createElement("div");
        actionDiv.className = "friend-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.textContent = "✏️ Edit";
        editBtn.className = "edit-btn";

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "🗑️ Delete";
        deleteBtn.className = "delete-btn";
        const resetPasswordBtn = document.createElement("button");
        resetPasswordBtn.type = "button";
        resetPasswordBtn.textContent = "🔐 Reset Password";
        resetPasswordBtn.className = "edit-btn";

        // Reset Friend Password
resetPasswordBtn.addEventListener("click", async function() {

    const newPassword = prompt(
        "Enter new password for " + friend.name + " (minimum 8 characters):"
    );

    if (newPassword === null) {
        return;
    }

    if (newPassword.length < 8) {
        alert("Password must be at least 8 characters.");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/friends/${friend._id || friend.id}/password`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    newPassword: newPassword
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Password reset failed");
        }

        alert("Friend password reset successfully! 🔐");

    } catch (error) {
        alert(error.message);
    }

});

        // Copy Birthday Link
const linkBtn = document.createElement("button");
linkBtn.type = "button";
linkBtn.textContent = "🔗 Copy Birthday Link";
linkBtn.className = "edit-btn";

linkBtn.addEventListener("click", async function() {

    const birthdayLink =
        window.location.origin +
        window.location.pathname.replace("dashboard.html", "birthday.html") +
        "?id=" + (friend._id || friend.id);

    try {
        await navigator.clipboard.writeText(birthdayLink);
        alert("Birthday Link Copied! 🎉\n" + birthdayLink);
    } catch (error) {
        alert("Unable to copy link. Please try again.");
    }

});

        
        // Edit Friend
        editBtn.addEventListener("click", function() {

            editingFriendId = friend._id || friend.id;

            friendName.value = friend.name;
            friendBirthday.value = friend.birthday.split("T")[0];
            friendPassword.value = "";
            friendMessage.value = friend.message;
            friendMusic.value = friend.music || "classic";

            // Load Existing Custom Quiz Questions
               questionsContainer.innerHTML = "";
               quizQuestions = [];

               if (friend.questions && friend.questions.length > 0) {
                friend.questions.forEach(function(question) {
                  addQuizQuestion(question);
                  });
               }

            friendPassword.placeholder = "Leave blank to keep current password";

            if (submitBtn) {
                submitBtn.textContent = "Update Friend";
            }

            friendModal.style.display = "flex";

        });


        
// Delete Friend through Backend
deleteBtn.addEventListener("click", async function() {

    const confirmDelete = confirm(
        "Are you sure you want to delete " + friend.name + "?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/friends/${friend._id || friend.id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete friend");
        }

        alert("Friend deleted successfully! 🗑️");

        await loadFriends();

    } catch (error) {
        alert(error.message);
    }

});


        actionDiv.appendChild(editBtn);
        actionDiv.appendChild(resetPasswordBtn);
        actionDiv.appendChild(deleteBtn);
        actionDiv.appendChild(linkBtn);

        card.appendChild(nameHeading);
        card.appendChild(birthdayText);
        card.appendChild(musicText);
        card.appendChild(messageText);
        card.appendChild(actionDiv);

        friendGrid.appendChild(card);

    });

    // Update dashboard statistics
    const statCards = document.querySelectorAll(".stats .stat-card");

    statCards.forEach(function(card) {

        const number = card.querySelector("p");

        if (number) {
            number.textContent = friends.length;
        }

    });

}

// Logout
logoutBtn.addEventListener("click", function() {

    sessionStorage.removeItem("birthdayVerseAdminToken");

    window.location.href = "admin.html";

});

// Load friends from MongoDB
loadFriends();

// Admin Change Password
const changePasswordForm = document.getElementById("changePasswordForm");

changePasswordForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const passwordMessage = document.getElementById("passwordMessage");

    if (newPassword !== confirmPassword) {
        passwordMessage.textContent = "New passwords do not match!";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/admin/change-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                currentPassword,
                newPassword,
                confirmPassword
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Password change failed");
        }

        passwordMessage.textContent = "Password changed successfully! 🎉";

        changePasswordForm.reset();

        setTimeout(function() {
            sessionStorage.removeItem("birthdayVerseAdminToken");
            window.location.href = "admin.html";
        }, 2000);

    } catch (error) {
        passwordMessage.textContent = error.message;
    }
});

// Show / Hide Admin Passwords
document.querySelectorAll(".toggle-password").forEach(function(button) {

    button.addEventListener("click", function() {

        const targetId = button.dataset.target;
        const passwordInput = document.getElementById(targetId);

        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            button.textContent = "🙈";
        } else {
            passwordInput.type = "password";
            button.textContent = "👁️";
        }

    });

});