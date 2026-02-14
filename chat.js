/* ========================
   GET CURRENT USER
======================== */

const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
    window.location.href = "login.html";
}

/* ========================
   GET POOL ID FROM URL
======================== */

const params = new URLSearchParams(window.location.search);
const poolId = parseInt(params.get("poolId"));

let pools = JSON.parse(localStorage.getItem("pools")) || [];
let pool = pools.find(p => p.id === poolId);

if (!pool) {
    alert("Pool no longer exists");
    window.location.href = "dashboard.html";
}

/* ========================
   CHECK EXPIRY
======================== */

if (pool.expiry <= Date.now()) {
    alert("Pool expired");
    window.location.href = "dashboard.html";
}

/* ========================
   CHECK PARTICIPANT
======================== */

if (!pool.participants.includes(currentUser.email)) {
    alert("You are not part of this pool");
    window.location.href = "dashboard.html";
}

/* ========================
   DISPLAY POOL INFO
======================== */

document.getElementById("poolRoute").innerText =
    `${pool.source} → ${pool.destination}`;

document.getElementById("poolInfo").innerText =
    `Time: ${pool.time} | Transport: ${pool.transport}`;

/* ========================
   LOAD PARTICIPANTS
======================== */

function loadParticipants() {
    const box = document.getElementById("participantsList");
    box.innerHTML = "";

    pool.participants.forEach(email => {
        const div = document.createElement("div");
        div.innerText = email === pool.creator
            ? email + " (Creator)"
            : email;

        box.appendChild(div);
    });
}

/* ========================
   LOAD MESSAGES
======================== */

function loadMessages() {

    pools = JSON.parse(localStorage.getItem("pools")) || [];
    pool = pools.find(p => p.id === poolId);

    if (!pool) {
        alert("Pool deleted");
        window.location.href = "dashboard.html";
        return;
    }

    const box = document.getElementById("chatMessages");
    box.innerHTML = "";

    pool.messages.forEach(msg => {

        const messageDiv = document.createElement("div");
        messageDiv.className = "message " +
            (msg.sender === currentUser.email ? "sent" : "received");

        messageDiv.innerHTML = `
            <strong>${msg.sender}</strong>
            <div>${msg.text}</div>
            <div class="time">${msg.time}</div>
        `;

        box.appendChild(messageDiv);
    });

    box.scrollTop = box.scrollHeight;
}

/* ========================
   SEND MESSAGE
======================== */

function sendMessage() {

    const input = document.getElementById("chatInput");
    const text = input.value.trim();

    if (!text) return;

    pool.messages.push({
        sender: currentUser.email,
        text: text,
        time: new Date().toLocaleTimeString()
    });

    localStorage.setItem("pools", JSON.stringify(pools));

    input.value = "";
    loadMessages();
}

/* ========================
   CLEAR CHAT (CREATOR ONLY)
======================== */

function clearChat() {

    if (currentUser.email !== pool.creator) {
        alert("Only creator can clear chat");
        return;
    }

    pool.messages = [];
    localStorage.setItem("pools", JSON.stringify(pools));
    loadMessages();
}

/* ========================
   DELETE POOL (CREATOR)
======================== */

function deletePool() {

    if (currentUser.email !== pool.creator) {
        alert("Only creator can delete pool");
        return;
    }

    pools = pools.filter(p => p.id !== poolId);
    localStorage.setItem("pools", JSON.stringify(pools));

    alert("Pool deleted");
    window.location.href = "dashboard.html";
}

/* ========================
   LEAVE POOL
======================== */

function leavePool() {

    if (currentUser.email === pool.creator) {
        alert("Creator cannot leave. Delete pool instead.");
        return;
    }

    pool.participants = pool.participants.filter(
        email => email !== currentUser.email
    );

    localStorage.setItem("pools", JSON.stringify(pools));

    alert("You left the pool");
    window.location.href = "dashboard.html";
}

/* ========================
   GO BACK
======================== */

function goBack() {
    window.location.href = "dashboard.html";
}

/* ========================
   AUTO REFRESH
======================== */

setInterval(loadMessages, 1000);

loadParticipants();
loadMessages();
