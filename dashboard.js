let habits = [];

/* ======================
   PAGE LOAD
====================== */
window.onload = function () {
    loadHabits();

    // 🔥 AUTO REFRESH EVERY 3 SECONDS
    setInterval(() => {
        loadHabits();
    }, 3000);
};

/* ======================
   LOAD HABITS FROM DB
====================== */

function loadHabits() {
    console.log("LOAD HABITS CALLED");

    let email = localStorage.getItem("user_email");

    if (!email) {
        console.log("❌ No user email found");
        return;
    }

    fetch("http://localhost:5000/get-habits", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
    })
    .then(res => res.json())
    .then(data => {

        console.log("SERVER DATA:", data);

        habits = Array.isArray(data) ? data : [];

        // table update
        if (typeof renderHabits === "function") {
            renderHabits();
        }

        // dashboard update 🔥 ADD THIS ALSO
        updateStats();
        updateProgress();
        updateGoals();
        updateSuccessRate();
        updateStreak();
        updateAchievements();

    })
    .catch(err => console.log("LOAD ERROR:", err));
}
function renderHabits() {

    let table = document.getElementById("habitTableBody");

    if (!table) return;

    let html = "";

    habits.forEach(habit => {
        html += `
        <tr>
            <td>${habit.habit_name}</td>
            <td>${habit.status}</td>
            <td></td>
        </tr>
        `;
    });

    table.innerHTML = html;
}

/* ======================
   STATS UPDATE
====================== */
function updateStats() {

    let total = habits.length;
    let completed = habits.filter(h => h.status === "Completed").length;
    let pending = total - completed;

    document.getElementById("total").innerText = total;
    document.getElementById("completed").innerText = completed;
    document.getElementById("pending").innerText = pending;
}
/* ======================
   PROGRESS BAR
====================== */
function updateProgress() {

    let total = habits.length;
    let completed = habits.filter(h => h.status === "Completed").length;

    let percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.querySelector(".progress").style.width = percent + "%";

    document.getElementById("progressText").innerText =
        percent + "% Habits Completed";
}

function updateSuccessRate() {

    let total = habits.length;

    let completed = habits.filter(
        h => h.status === "Completed"
    ).length;

    let rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("successRate").innerText =
        rate + "%";
}

function updateGoals() {

    let completed = habits.filter(
        h => h.status === "Completed"
    ).length;

    document.getElementById("dailyGoal").innerText =
        completed + "/5";

    document.getElementById("weeklyGoal").innerText =
        completed + "/30";

    document.getElementById("monthlyGoal").innerText =
        completed + "/120";
}

function updateStreak() {

    let completed = habits.filter(
        h => h.status === "Completed"
    ).length;

    document.getElementById("currentStreak").innerText =
        completed + " Days";

    document.getElementById("bestStreak").innerText =
        completed + " Days";
}
function updateAchievements() {

    let total = habits.length;
    let completed = habits.filter(h => h.status === "Completed").length;

    // Gold Badge
    let gold = completed >= 10 ? "Unlocked 🥇" : "Locked 🔒";

    // Top Performer
    let top = completed >= 20 ? "Unlocked ⭐" : "Locked 🔒";

    // Level System
    let level = Math.floor(completed / 5);

    document.querySelector(".stats-cards").innerHTML = `
        <div class="stat-card">
            <i class="fas fa-medal"></i>
            <h3>${gold}</h3>
            <p>Gold Badge</p>
        </div>

        <div class="stat-card">
            <i class="fas fa-star"></i>
            <h3>${top}</h3>
            <p>Top Performer</p>
        </div>

        <div class="stat-card">
            <i class="fas fa-award"></i>
            <h3>Level ${level}</h3>
            <p>Habit Master</p>
        </div>
    `;
}

function showHabits() {

    let table = document.querySelector(".habit-table");

    table.style.border = "2px solid green";

    table.scrollIntoView({ behavior: "smooth" });

    setTimeout(() => {
        table.style.border = "none";
    }, 2000);
}
function goHabits() {
    window.location.href = "myhabit.html";

}
window.addEventListener("storage", function () {
    loadHabits();
});
function logoutUser() {

    localStorage.removeItem("user_email");
    localStorage.removeItem("user_id");

    window.location.href = "login.html";
}