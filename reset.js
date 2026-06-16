async function resetPassword() {

    let newPassword = document.getElementById("newPassword").value.trim();
    let email = localStorage.getItem("email");

    if (!newPassword) {
        alert("Enter new password");
        return;
    }

    let res = await fetch("http://localhost:5000/reset-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, newPassword })
    });

    let data = await res.json();
    alert(data.message);

    if (data.message.includes("success")) {
        window.location.href = "login.html";
    }
}