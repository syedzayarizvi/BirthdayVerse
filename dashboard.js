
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

// Storage
const STORAGE_KEY = "birthdayVerseFriends";

let friends = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Edit mode
let editingFriendId = null;

// Submit button
const submitBtn = friendForm.querySelector(
    'button[type="submit"], input[type="submit"]'
);

const originalButtonText = submitBtn
    ? submitBtn.textContent
    : "";

// Save data
function saveFriends() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(friends));
}

// Open Add Friend Modal
addFriendBtn.addEventListener("click", function() {

    editingFriendId = null;

    friendForm.reset();

    if (submitBtn) {
        submitBtn.textContent = "Add Friend";
    }

    friendModal.style.display = "flex";
});

// Close Modal
function closeFriendModal() {

    friendModal.style.display = "none";

    friendForm.reset();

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

// Add or Update Friend
friendForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = friendName.value.trim();
    const birthday = friendBirthday.value;
    const password = friendPassword.value;
    const message = friendMessage.value.trim();

    if (!name || !birthday || !password || !message) {
        alert("Please fill all the details!");
        return;
    }

    // Check duplicate password
    const duplicatePassword = friends.some(function(friend) {

        return friend.password === password &&
               friend.id !== editingFriendId;

    });

    if (duplicatePassword) {
        alert("This password is already used!");
        return;
    }

    if (editingFriendId !== null) {

        // Update existing friend
        friends = friends.map(function(friend) {

            if (friend.id === editingFriendId) {

                return {
                    ...friend,
                    name: name,
                    birthday: birthday,
                    password: password,
                    message: message
                };

            }

            return friend;

        });

        alert("Friend updated successfully! 🎉");

    } else {

        // Create new friend
        const newFriend = {
            id: Date.now(),
            name: name,
            birthday: birthday,
            password: password,
            message: message
        };

        friends.push(newFriend);

        alert("Friend added successfully! 🎉");
    }

    saveFriends();

    displayFriends();

    closeFriendModal();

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
        birthdayText.textContent = "Birthday: " + friend.birthday;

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

        // Copy Birthday Link
const linkBtn = document.createElement("button");
linkBtn.type = "button";
linkBtn.textContent = "🔗 Copy Birthday Link";
linkBtn.className = "edit-btn";

linkBtn.addEventListener("click", async function() {

    const birthdayLink =
        window.location.origin +
        window.location.pathname.replace("dashboard.html", "birthday.html") +
        "?id=" + friend.id;

    try {
        await navigator.clipboard.writeText(birthdayLink);
        alert("Birthday Link Copied! 🎉\n" + birthdayLink);
    } catch (error) {
        alert("Unable to copy link. Please try again.");
    }

});

        // Edit Friend
        editBtn.addEventListener("click", function() {

            editingFriendId = friend.id;

            friendName.value = friend.name;
            friendBirthday.value = friend.birthday;
            friendPassword.value = friend.password;
            friendMessage.value = friend.message;

            if (submitBtn) {
                submitBtn.textContent = "Update Friend";
            }

            friendModal.style.display = "flex";

        });

        // Delete Friend
        deleteBtn.addEventListener("click", function() {

            const confirmDelete = confirm(
                "Are you sure you want to delete " +
                friend.name + "?"
            );

            if (confirmDelete) {

                friends = friends.filter(function(item) {
                    return item.id !== friend.id;
                });

                saveFriends();

                displayFriends();

                alert("Friend deleted successfully! 🗑️");

            }

        });

        actionDiv.appendChild(editBtn);
        actionDiv.appendChild(deleteBtn);
        actionDiv.appendChild(linkBtn);

        card.appendChild(nameHeading);
        card.appendChild(birthdayText);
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

    window.location.href = "admin.html";

});

// Load saved friends
displayFriends();
