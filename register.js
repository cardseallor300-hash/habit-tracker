function registerUser() {
    let inputs = document.querySelectorAll(".login-box input");

    let firstName = inputs[0].value.trim();
    let lastName = inputs[1].value.trim();
    let email = inputs[2].value.trim();
    let password = inputs[3].value.trim();

    if (!firstName || !lastName || !email || !password) {
        alert("Please fill all fields");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let exists = users.find(u => u.email === email);

    if (exists) {
        alert("User already exists");
        return;
    }

    users.push({ firstName, lastName, email, password });

    localStorage.setItem("users", JSON.stringify(users));

    alert("Account created successfully");

    window.location.href = "login.html";
}