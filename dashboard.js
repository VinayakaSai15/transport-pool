/* ===========================
   SESSION CHECK
=========================== */

const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
    window.location.href = "login.html";
}

document.getElementById("userName").innerText = currentUser.name;

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

/* ===========================
   FORM ELEMENTS
=========================== */

const poolForm = document.getElementById("poolForm");
const seatsInput = document.getElementById("seats");
const maleInput = document.getElementById("maleCount");
const femaleInput = document.getElementById("femaleCount");

/* ===========================
   ENABLE GENDER INPUTS
=========================== */

seatsInput.addEventListener("input", function () {
    const seats = parseInt(this.value);

    if (seats > 1) {
        maleInput.disabled = false;
        femaleInput.disabled = false;
    } else {
        maleInput.disabled = true;
        femaleInput.disabled = true;
        maleInput.value = "";
        femaleInput.value = "";
    }
});

/* ===========================
   CREATE POOL
=========================== */

poolForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const source = document.getElementById("source").value.trim();
    const destination = document.getElementById("destination").value.trim();
    const time = document.getElementById("time").value;
    const seats = parseInt(seatsInput.value);
    const males = parseInt(maleInput.value) || 0;
    const females = parseInt(femaleInput.value) || 0;
    const transport = document.getElementById("transport").value;
    const expiryInput = document.getElementById("expiryTime").value;

    if (!source || !destination || !time || !seats || !transport) {
        alert("Please fill all required fields!");
        return;
    }

    if (seats > 1 && (males + females !== seats)) {
        alert("Male + Female count must equal Total People!");
        return;
    }

    let expiry;

    if (expiryInput) {
        expiry = new Date(expiryInput).getTime();

        if (expiry <= Date.now()) {
            alert("Expiry time must be in the future!");
            return;
        }
    } else {
        // 🔥 DEFAULT 48 HOURS
        expiry = Date.now() + (48 * 60 * 60 * 1000);
    }

    let pools = JSON.parse(localStorage.getItem("pools")) || [];

    const newPool = {
        id: Date.now(),
        creator: currentUser.email,
        source,
        destination,
        time,
        seats,
        maleCount: males,
        femaleCount: females,
        transport,
        createdAt: Date.now(),
        expiry,
        participants: [currentUser.email],
        messages: []
    };

    pools.push(newPool);

    // Sort newest first
    pools.sort((a, b) => b.createdAt - a.createdAt);

    localStorage.setItem("pools", JSON.stringify(pools));

    poolForm.reset();
    maleInput.disabled = true;
    femaleInput.disabled = true;

    loadPools();
});

/* ===========================
   LOAD POOLS
=========================== */

function loadPools(filteredPools = null) {

    const container = document.getElementById("poolContainer");
    container.innerHTML = "";

    let pools = filteredPools || JSON.parse(localStorage.getItem("pools")) || [];

    const now = Date.now();

    // Remove expired pools automatically
    pools = pools.filter(pool => pool.expiry > now);
    localStorage.setItem("pools", JSON.stringify(pools));

    if (pools.length === 0) {
        container.innerHTML = "<p>No active pools available</p>";
        return;
    }

    pools.forEach(pool => {

        const timeLeft = pool.expiry - now;
        const minutes = Math.floor(timeLeft / 60000);
        const seconds = Math.floor((timeLeft % 60000) / 1000);

        const seatsLeft = pool.seats - pool.participants.length;

        const card = document.createElement("div");
        card.className = "pool-card";

        let timerClass = "";
        if (minutes <= 1) timerClass = "expiring";
        else if (minutes <= 5) timerClass = "warning";

        card.innerHTML = `
            <h4>${pool.source} → ${pool.destination}</h4>
            <p><strong>Time:</strong> ${pool.time}</p>
            <p><strong>Seats Left:</strong> ${seatsLeft}</p>
            <p><strong>Transport:</strong> ${pool.transport}</p>
            <p class="${timerClass}">
                Expires in: ${minutes}m ${seconds}s
            </p>
        `;

        /* JOIN BUTTON */
        const joinBtn = document.createElement("button");
        joinBtn.className = "join-btn";
        joinBtn.innerText = seatsLeft > 0 ? "Join Pool" : "Full";

        if (minutes <= 1 || seatsLeft <= 0) {
            joinBtn.disabled = true;
        }

        joinBtn.onclick = () => joinPool(pool.id);
        card.appendChild(joinBtn);

        /* CREATOR CLOSE BUTTON */
        if (pool.creator === currentUser.email) {
            const closeBtn = document.createElement("button");
            closeBtn.className = "close-btn";
            closeBtn.innerText = "Close Pool";
            closeBtn.onclick = () => closePool(pool.id);
            card.appendChild(closeBtn);
        }

        container.appendChild(card);
    });
}

/* ===========================
   JOIN POOL
=========================== */

function joinPool(id) {

    let pools = JSON.parse(localStorage.getItem("pools"));
    const pool = pools.find(p => p.id === id);

    if (!pool) return;

    if (!pool.participants.includes(currentUser.email)) {
        pool.participants.push(currentUser.email);
        localStorage.setItem("pools", JSON.stringify(pools));
    }

    window.location.href = `chat.html?poolId=${id}`;
}

/* ===========================
   CLOSE POOL (CREATOR)
=========================== */

function closePool(id) {

    let pools = JSON.parse(localStorage.getItem("pools")) || [];
    pools = pools.filter(pool => pool.id !== id);

    localStorage.setItem("pools", JSON.stringify(pools));
    loadPools();
}

/* ===========================
   FILTERS
=========================== */

function applyFilters() {

    const source = document.getElementById("filterSource").value.toLowerCase();
    const time = document.getElementById("filterTime").value;
    const transport = document.getElementById("filterTransport").value;

    let pools = JSON.parse(localStorage.getItem("pools")) || [];

    const filtered = pools.filter(pool =>
        (source === "" || pool.source.toLowerCase().includes(source)) &&
        (time === "" || pool.time === time) &&
        (transport === "" || pool.transport === transport)
    );

    loadPools(filtered);
}

function resetFilters() {
    document.getElementById("filterSource").value = "";
    document.getElementById("filterTime").value = "";
    document.getElementById("filterTransport").value = "";
    loadPools();
}

/* ===========================
   LIVE TIMER REFRESH
=========================== */

setInterval(loadPools, 1000);

/* INITIAL LOAD */
loadPools();
