let habits = [];

// page load par data load
window.onload = function () {
    let saved = localStorage.getItem("habits");
    if (saved) {
        habits = JSON.parse(saved);
    }
    renderHabits();
    
};

// ADD HABIT
function addHabit() {
    let input = document.querySelector(".add-habit input");
    let text = input.value.trim();

    if (text === "") {
        alert("Please enter a habit");
        return;
    }

    let habit = {
        id: Date.now(),
        name: text,
        status: "Pending"
    };

    habits.push(habit);

    saveData();
    renderHabits();

    input.value = "";
}

// DELETE HABIT
function deleteHabit(id) {
    habits = habits.filter(h => h.id !== id);
    saveData();
    renderHabits();
}

// COMPLETE HABIT
function completeHabit(id) {
    habits.forEach(h => {
        if (h.id === id) {
            h.status = h.status === "Completed" ? "Pending" : "Completed";
        }
    });

    saveData();
    renderHabits();
}

// SAVE TO LOCAL STORAGE
function saveData() {
    localStorage.setItem("habits", JSON.stringify(habits));
}
function updateStats() {
    let total = habits.length;
    let completed = habits.filter(h => h.status === "Completed").length;
    let pending = habits.filter(h => h.status === "Pending").length;

    document.getElementById("total").innerText = total;
    document.getElementById("completed").innerText = completed;
    document.getElementById("pending").innerText = pending;
}

// RENDER TABLE
function renderHabits() {
    let table = document.querySelector("table");

    let html = `
        <tr>
            <th>Habit</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
    `;

    habits.forEach(habit => {
        html += `
        <tr>
            <td>${habit.name}</td>
            <td>${habit.status}</td>
            <td>
                <button class="complete-btn" onclick="completeHabit(${habit.id})">
                    Complete
                </button>

                <button class="delete-btn" onclick="deleteHabit(${habit.id})">
                 Delete
                </button>
            </td>
        </tr>
        `;
    });

    table.innerHTML = html;

    updateProgress();
    updateStats();   // ✔ IMPORTANT (cards update)
}
// PROGRESS BAR UPDATE
function updateProgress() {
    let total = habits.length;
    let completed = habits.filter(h => h.status === "Completed").length;

    let percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.querySelector(".progress").style.width = percent + "%";

    document.querySelector(".progress-section p").innerText =
        percent + "% Habits Completed";
}
function logoutUser() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_email");

    window.location.href = "login.html";
}