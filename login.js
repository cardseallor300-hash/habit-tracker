
async function loginUser() {
    let email = document.querySelector('input[type="email"]').value.trim();
    let password = document.querySelector('input[type="password"]').value.trim();

    if (!email || !password) {
        alert("Please fill all fields");
        return;
    }

    try {
        let res = await fetch("http://localhost:5000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        let data = await res.json();

        if (data.user) {
            localStorage.setItem("user_id", data.user.id);
            localStorage.setItem("user_email", data.user.email);

            window.location.href = "dashboard.html";
        } else {
            alert(data.message || "Login failed");
        }

    } catch (error) {
        console.log(error);
        alert("Server error, please try again");
    }
}

async function registerUser() {
    let email = document.querySelector('input[type="email"]').value.trim();
    let password = document.querySelector('input[type="password"]').value.trim();

    if (!email || !password) {
        alert("Fill all fields");
        return;
    }

    try {
        let res = await fetch("http://localhost:5000/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        let data = await res.json();

        alert(data.message);

        if (data.message.includes("success")) {
            window.location.href = "login.html";
        }

    } catch (error) {
        console.log(error);
        alert("Server error");
    }
}


function forgotPassword() {
    let email = prompt("Enter your registered email:");

    if (!email) {
        alert("Email required");
        return;
    }

    fetch("http://localhost:5000/forgot-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
    })
    .catch(err => {
        console.log(err);
        alert("Server error");
    });
}
