// Verify Friend Login
const friendToken = sessionStorage.getItem("birthdayVerseFriendToken");

if (!friendToken) {
    window.location.href = "index.html";
}

// Verify Friend Token with Backend
async function verifyFriendSession() {
    try {
        const response = await fetch(
            "https://birthdayverse-4y8q.onrender.com/api/friends/profile",
            {
                headers: {
                    "Authorization": `Bearer ${friendToken}`
                }
            }
        );

        if (!response.ok) {
            sessionStorage.removeItem("birthdayVerseFriendToken");
            sessionStorage.removeItem("birthdayVerseLoggedFriend");

            if (response.status === 401) {
                alert("Your session has expired. Please login again.");
            } else {
                alert("Unable to verify your session. Please login again.");
            }

            window.location.href = "index.html";
            return false;
        }

        const friend = await response.json();

sessionStorage.setItem(
    "birthdayVerseLoggedFriend",
    JSON.stringify(friend)
);

// Load Friend's Custom Questions
if (Array.isArray(friend.questions) && friend.questions.length > 0) {
    questions = friend.questions;
} else {
    questions = defaultQuestions;
}

        return true;

    } catch (error) {
        sessionStorage.removeItem("birthdayVerseFriendToken");
        sessionStorage.removeItem("birthdayVerseLoggedFriend");
        window.location.href = "index.html";
        return false;
    }
}
// BirthdayVerse - Interactive Birthday Quiz

let questions = [];
const defaultQuestions = [
    {
        question: "1. What is your friend's favourite colour?",
        options: ["White", "Blue", "Black", "Pink"],
        answer: "White"
    },
    {
        question: "2. What is your friend's favourite food?",
        options: ["Pizza", "Burger", "Biryani", "Pasta"],
        answer: "Biryani"
    },
    {
        question: "3. What is your friend's favourite subject?",
        options: ["Science", "Maths", "English", "Computer"],
        answer: "Maths"
    },
    {
        question: "4. Which season does your friend like?",
        options: ["Summer", "Winter", "Rainy", "Spring"],
        answer: "Winter"
    },
    {
        question: "5. What is your friend's favourite animal?",
        options: ["Cat", "Dog", "Rabbit", "Lion"],
        answer: "Lion"
    }
];

let currentQuestion = 0;
let score = 0;
let selectedAnswer = "";

let timeLeft = 15;
let timerInterval;
const timerElement = document.getElementById("timer");

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");
const nextBtn = document.getElementById("nextBtn");

const quizBox = document.getElementById("quizBox");
const resultBox = document.getElementById("resultBox");


// Open Birthday Surprise

document.getElementById("surpriseBtn").addEventListener("click", function() {

    document.getElementById("surpriseBtn").style.display = "none";

    document.querySelector(".quiz-container > h1").style.display = "none";

    document.querySelector(".quiz-container > p").style.display = "none";

    document.querySelector("#resultBox > h2").style.display = "none";

    document.getElementById("score").style.display = "none";

    document.getElementById("resultMessage").style.display = "none";

    document.querySelector("#resultBox button[onclick='restartQuiz()']").style.display = "none";

    document.getElementById("birthdaySurprise").style.display = "block";

    createConfetti();

    // Play Music Selected by Admin
const birthdayMusic = document.getElementById("birthdayMusic");
const musicBtn = document.getElementById("musicBtn");

const savedFriend = JSON.parse(
    sessionStorage.getItem("birthdayVerseLoggedFriend") || "{}"
);

const musicFiles = {
    classic: "assets/music/classic.mp3",
    piano: "assets/music/piano.mp3",
    party: "assets/music/party.mp3",
    cheerful: "assets/music/cheerful.mp3"
};

const selectedMusic = savedFriend.music || "classic";

if (selectedMusic === "none") {
    musicBtn.style.display = "none";
} else {
    birthdayMusic.src = musicFiles[selectedMusic] || musicFiles.classic;

    birthdayMusic.play()
        .then(function() {
            musicBtn.textContent = "⏸️ Pause Birthday Music";
        })
        .catch(function() {
            musicBtn.textContent = "▶️ Play Birthday Music";
        });
}
});

// Music Play / Pause Control

document.getElementById("musicBtn").addEventListener("click", function() {

    const birthdayMusic = document.getElementById("birthdayMusic");
    const musicBtn = document.getElementById("musicBtn");

    if (birthdayMusic.paused) {

        birthdayMusic.play()
            .then(function() {
                musicBtn.textContent = "⏸️ Pause Birthday Music";
            })
            .catch(function() {
                musicBtn.textContent = "▶️ Play Birthday Music";
            });

    } else {

        birthdayMusic.pause();
        musicBtn.textContent = "▶️ Play Birthday Music";

    }

});


// Display Question

// Start Quiz Timer

function startTimer() {

    clearInterval(timerInterval);

    timeLeft = 15;
    timerElement.textContent = "⏱️ Time Left: " + timeLeft + "s";

    timerElement.style.background = "rgba(168, 85, 247, 0.2)";
    timerElement.style.borderColor = "#a855f7";
    timerElement.style.color = "#ffffff";

    timerInterval = setInterval(function() {

        timeLeft--;

        timerElement.textContent =
            "⏱️ Time Left: " + timeLeft + "s";

            if (timeLeft <= 5) {
    timerElement.style.background = "rgba(220, 38, 38, 0.3)";
    timerElement.style.borderColor = "#ef4444";
    timerElement.style.color = "#fca5a5";
} else {
    timerElement.style.background = "rgba(168, 85, 247, 0.2)";
    timerElement.style.borderColor = "#a855f7";
    timerElement.style.color = "#ffffff";
}

        if (timeLeft <= 0) {

            clearInterval(timerInterval);

            currentQuestion++;

            if (currentQuestion < questions.length) {
                showQuestion();
            } else {
                showResult();
            }

        }

    }, 1000);

}

function showQuestion() {

    selectedAnswer = "";
    startTimer();
    nextBtn.disabled = true;

    const current = questions[currentQuestion];

    // Update Progress Bar

const progress = ((currentQuestion + 1) / questions.length) * 100;

document.getElementById("progressBar").style.width = progress + "%";

document.getElementById("progressText").textContent =
    "Question " + (currentQuestion + 1) + " of " + questions.length;

    questionElement.textContent = current.question;
    optionsElement.innerHTML = "";

    current.options.forEach(function(option) {

        const button = document.createElement("button");

        button.textContent = option;
        button.className = "option-btn";

        
button.addEventListener("click", function() {
    clearInterval(timerInterval);

    selectedAnswer = option;

    document.querySelectorAll(".option-btn")
        .forEach(btn => {
            btn.disabled = true;
            btn.style.background = "";
        });

    if (selectedAnswer === current.answer) {
        button.style.background = "#16a34a";
        button.textContent = "✓ " + option;
    } else {
        button.style.background = "#dc2626";
        button.textContent = "✗ " + option;

        // Show correct answer in green
        document.querySelectorAll(".option-btn")
            .forEach(btn => {
                if (btn.textContent === current.answer) {
                    btn.style.background = "#16a34a";
                    btn.textContent = "✓ " + current.answer;
                }
            });
    }

    nextBtn.disabled = false;

});


        optionsElement.appendChild(button);

    });

}

// Next Question

nextBtn.addEventListener("click", function() {

    if (selectedAnswer === "") return;

    clearInterval(timerInterval);

    if (selectedAnswer === questions[currentQuestion].answer) {
        score++;
    }

    currentQuestion++;

    if (currentQuestion < questions.length) {
        showQuestion();
    } else {
        showResult();
    }

});

// Show Final Result

async function showResult() {

    quizBox.style.display = "none";
    let loggedFriend;

try {
    const response = await fetch("https://birthdayverse-4y8q.onrender.com/api/friends/profile", {
            headers: {
                "Authorization": `Bearer ${friendToken}`
            }
        }
    );

    if (!response.ok) {
        throw new Error("Session expired. Please login again.");
    }

    loggedFriend = await response.json();

    sessionStorage.setItem(
        "birthdayVerseLoggedFriend",
        JSON.stringify(loggedFriend)
    );

    document.getElementById("friendName").textContent =
        "Dear " + loggedFriend.name + " ❤️";

    document.getElementById("birthdayMessage").textContent =
        loggedFriend.message;

} catch (error) {
    alert(error.message);
    sessionStorage.clear();
    window.location.href = "index.html";
    return;
}
    resultBox.style.display = "block";

    document.getElementById("score").textContent =
        "Your Score: " + score + " / " + questions.length;

    let message = "";

    if (score === questions.length) {
        message = "Amazing! You know your friend very well! ❤️";
    } else if (score >= 3) {
        message = "Great! You know your friend quite well! 🎉";
    } else {
        message = "Keep learning more about your friend! 😊";
    }

    document.getElementById("resultMessage").textContent = message;

}

// Restart Quiz

function restartQuiz() {

    currentQuestion = 0;
    score = 0;

    quizBox.style.display = "block";
    resultBox.style.display = "none";

    showQuestion();

}

// Start Quiz After Backend Verification

async function startVerifiedQuiz() {
    const isValid = await verifyFriendSession();

    if (isValid) {
        showQuestion();
    }
}

startVerifiedQuiz();

// Recheck session when returning to quiz page
window.addEventListener("pageshow", function(event) {
    if (event.persisted) {
        verifyFriendSession();
    }
});

// Friend Logout
const friendLogoutBtn = document.getElementById("friendLogoutBtn");

friendLogoutBtn.addEventListener("click", function() {
    sessionStorage.removeItem("birthdayVerseFriendToken");
    sessionStorage.removeItem("birthdayVerseLoggedFriend");
    sessionStorage.removeItem("birthdayVerseTargetFriend");

    window.location.href = "index.html";
});

// Birthday Confetti Effect

function createConfetti() {

    const container = document.getElementById("confetti-container");

    const colors = [
        "#ff0000",
        "#ffff00",
        "#00ff00",
        "#00bfff",
        "#ff69b4",
        "#a855f7"
    ];

    for (let i = 0; i < 100; i++) {

        const confetti = document.createElement("div");

        confetti.className = "confetti";

        confetti.style.left = Math.random() * 100 + "vw";

        confetti.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        confetti.style.animationDuration =
            (3 + Math.random() * 3) + "s";

        container.appendChild(confetti);

        setTimeout(function() {
            confetti.remove();
        }, 6000);
    }
}
