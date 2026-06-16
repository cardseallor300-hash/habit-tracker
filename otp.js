async function sendOTP() {

    console.log("BUTTON CLICKED");

    let email = document.getElementById("email").value.trim();

    console.log("EMAIL:", email);

    let res = await fetch("http://localhost:5000/send-otp", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
    });

    console.log("REQUEST SENT");

    let data = await res.json();

    console.log("RESPONSE:", data);

    alert(data.message);
}