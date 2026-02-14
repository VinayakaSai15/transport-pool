const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    // College Email Regex (your pattern)
    const collegeRegex = /^[a-zA-Z]+\.(2[0-6])[A-Za-z]{3}[0-9]{4,5}@vitapstudent\.ac\.in$/;

    if (!collegeRegex.test(email)) {
        showLoginMessage("Invalid college email format", "red");
        return;
    }

    if (password.length < 6) {
        showLoginMessage("Password must be at least 6 characters", "red");
        return;
    }

    // 🔹 Get all registered users (ARRAY)
    const users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.length === 0) {
        showLoginMessage("No users registered. Please register first.", "red");
        return;
    }

    // 🔹 Find matching user
    const validUser = users.find(user => 
        user.email === email && user.password === password
    );

    if (!validUser) {
        showLoginMessage("Incorrect email or password", "red");
        return;
    }

    // 🔹 Store logged-in session
    localStorage.setItem("currentUser", JSON.stringify(validUser));

    showLoginMessage("Login Successful 🎉", "green");

    setTimeout(() => {
        window.location.href = "dashboard.html";
    }, 1000);

});

function showLoginMessage(text, color) {
    loginMessage.textContent = text;
    loginMessage.style.color = color;
}
