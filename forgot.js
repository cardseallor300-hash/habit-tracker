async function sendOTP() {

    console.log("BUTTON CLICKED");

    let email = document.getElementById("email");

    if (!email) {
        alert("Email input not found");
        return;
    }

    email = email.value.trim();

    if (!email) {
        alert("Enter email");
        return;
    }

    console.log("EMAIL:", email);

    try {
        let res = await fetch("http://127.0.0.1:5000/send-otp", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        let data = await res.json();

        console.log("RESPONSE:", data);

        alert(data.message);

        if (data.message.includes("OTP sent")) {
            localStorage.setItem("email", email);
            window.location.href = "otp.html";
        }

    } catch (error) {
        console.log("FETCH ERROR:", error);
        alert("Server not responding");
    }
}