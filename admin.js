
const adminForm = document.getElementById("adminLoginForm");

adminForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;

    const message = document.getElementById("adminMessage");

    message.textContent = "Admin authentication will be connected soon! 🔐";
    message.style.color = "#c6a7ff";

});
