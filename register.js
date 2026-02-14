// const form = document.getElementById("registerForm");
// const message = document.getElementById("message");

// form.addEventListener("submit", function(event) {

//     event.preventDefault();  // 🔥 stop page refresh

//     const name = document.getElementById("name").value.trim();
//     const email = document.getElementById("email").value.trim();
//     const password = document.getElementById("password").value.trim();
//     const gender = document.querySelector('input[name="gender"]:checked');

//     // College email regex (example: must end with .edu)
//     const collegeRegex = /^[a-zA-Z]+\.(2[0-6])[A-Za-z]{3}[0-9]{4,5}@vitapstudent\.ac\.in$/;

//     // Validation
//     if (name === "") {
//         showMessage("Name is required", "red");
//         return;
//     }

//     if (!collegeRegex.test(email)) {
//         showMessage("Use your college email (example@vitapstudent.ac.in)", "red");
//         return;
//     }

//     if (!gender) {
//         showMessage("Please select your gender", "red");
//         return;
//     }

//     if (password.length < 6) {
//         showMessage("Password must be at least 6 characters", "red");
//         return;
//     }

//     // Save user in localStorage
//     const user = {
//         name: name,
//         email: email,
//         password: password,
//         gender: gender.value
//     };
//     localStorage.setItem("user", JSON.stringify(user));

//     // If all good
//     showMessage("Registration Successful 🎉", "green");

//     // You can later send this data to backend here
// });

// function showMessage(text, color) {
//     message.textContent = text;
//     message.style.color = color;
// }


document.getElementById("registerForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const messageBox = document.getElementById("message");

    // 🔹 REGEX for VIT AP student email only
    const emailRegex = /^[a-zA-Z0-9._%+-]+@vitapstudent\.ac\.in$/;

    if (!emailRegex.test(email)) {
        messageBox.innerText = "Only VIT AP student emails allowed!";
        messageBox.style.color = "red";
        return;
    }

    if (password.length < 6) {
        messageBox.innerText = "Password must be at least 6 characters!";
        messageBox.style.color = "red";
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        messageBox.innerText = "User already exists!";
        messageBox.style.color = "red";
        return;
    }

    users.push({ name, email, password });
    localStorage.setItem("users", JSON.stringify(users));

    messageBox.style.color = "green";
    messageBox.innerText = "Registration successful! Redirecting...";

    setTimeout(() => {
        window.location.href = "login.html";
    }, 1500);
});
