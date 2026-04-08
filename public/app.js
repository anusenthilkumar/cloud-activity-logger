// Global State
let currentUser = JSON.parse(sessionStorage.getItem('user'));
let lastActiveTime = Date.now();
let activityInterval;
let logInterval;
let inactivityCheckInterval;

// DOM Elements - Login
const loginForm = document.getElementById('loginForm');
const errorMsg = document.getElementById('errorMsg');
const loginBtn = document.getElementById('loginBtn');
const loginLoader = document.getElementById('loginLoader');

// DOM Elements - Dashboard
const displayUsername = document.getElementById('displayUsername');
const logoutBtn = document.getElementById('logoutBtn');
const statusDot = document.getElementById('statusDot');
const currentStatusText = document.getElementById('currentStatusText');
const markActiveBtn = document.getElementById('markActiveBtn');
const markInactiveBtn = document.getElementById('markInactiveBtn');
const alertBox = document.getElementById('alertBox');
const logsBody = document.getElementById('logsBody');
const noLogsMsg = document.getElementById('noLogsMsg');

document.addEventListener('DOMContentLoaded', () => {
    // Basic Router
    if (window.location.pathname.includes('dashboard.html')) {
        if (!currentUser) {
            window.location.href = 'index.html';
            return;
        }
        initDashboard();
    } else {
        if (currentUser) {
            window.location.href = 'dashboard.html';
        }
        if (loginForm) initLogin();
    }
});

// --- LOGIN LOGIC ---
function initLogin() {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        loginLoader.classList.remove('hidden');
        loginBtn.disabled = true;
        errorMsg.textContent = '';
        
        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            
            if (data.success) {
                // simple storage for tutorial purposes
                sessionStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = 'dashboard.html';
            } else {
                errorMsg.textContent = data.message || 'Invalid credentials';
            }
        } catch (err) {
            errorMsg.textContent = 'Server error. Please try again.';
        } finally {
            loginLoader.classList.add('hidden');
            loginBtn.disabled = false;
        }
    });
}

// --- DASHBOARD LOGIC ---
function initDashboard() {
    displayUsername.textContent = currentUser.Username;
    
    // Admin vs Employee View Logic
    const logsCard = document.querySelector('.logs-card');
    const dashboardContent = document.querySelector('.dashboard-content');
    
    if (currentUser.Username === 'admin') {
        // Only admins fetch and see logs
        fetchLogs();
        logInterval = setInterval(fetchLogs, 5000);
    } else {
        // Employees cannot see the logs card
        logsCard.classList.add('hidden');
        // Center the remaining card
        dashboardContent.style.gridTemplateColumns = '1fr';
        dashboardContent.style.maxWidth = '600px';
    }
    
    // Log initial Login activity
    logActivity('Login');
    setStatusUI('Active');
    
    // Auto log "Active" every 1 minute if user clicked something recently
    activityInterval = setInterval(() => {
        if (Date.now() - lastActiveTime < 300000) { // If active within 5 mins
            logActivity('Active');
        }
    }, 60000);
    
    // Inactivity warning checker every 5s
    inactivityCheckInterval = setInterval(checkInactivity, 5000);

    // Track user clicks/typing on dashboard to simulate presence
    document.addEventListener('mousemove', resetActivityTimer);
    document.addEventListener('keydown', resetActivityTimer);

    // Manual status controls
    markActiveBtn.addEventListener('click', () => {
        resetActivityTimer();
        setStatusUI('Active');
        logActivity('Active');
    });

    markInactiveBtn.addEventListener('click', () => {
        lastActiveTime = Date.now() - 300000; // immediately trigger afk
        setStatusUI('Inactive');
        logActivity('Inactive');
        checkInactivity();
    });

    // Logout
    logoutBtn.addEventListener('click', () => {
        logActivity('Logout');
        sessionStorage.removeItem('user');
        window.location.href = 'index.html';
    });
}

function resetActivityTimer() {
    lastActiveTime = Date.now();
    alertBox.classList.add('hidden');
    setStatusUI('Active');
}

function setStatusUI(status) {
    if (status === 'Active') {
        statusDot.className = 'status-indicator active';
        currentStatusText.textContent = 'Active (Online)';
        markActiveBtn.classList.add('pulse-anim');
    } else {
        statusDot.className = 'status-indicator inactive';
        currentStatusText.textContent = 'Inactive (AFK)';
        markActiveBtn.classList.remove('pulse-anim');
    }
}

function checkInactivity() {
    const timeSinceLastAction = Date.now() - lastActiveTime;
    
    // If no activity for 5 minutes (300,000 ms)
    if (timeSinceLastAction > 300000) { 
        alertBox.classList.remove('hidden');
        if (currentStatusText.textContent.includes('Active')) {
            setStatusUI('Inactive');
            logActivity('Inactive');
        }
    } else {
        alertBox.classList.add('hidden');
    }
}

async function logActivity(status) {
    try {
        await fetch('/api/log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ employeeId: currentUser.Id, status })
        });
        fetchLogs(); // refresh table immediately
    } catch (e) {
        console.error('Error logging activity: ', e);
    }
}

async function fetchLogs() {
    try {
        const res = await fetch('/api/logs');
        const logs = await res.json();
        
        logsBody.innerHTML = '';
        if (logs.length === 0) {
            noLogsMsg.classList.remove('hidden');
            return;
        }
        
        noLogsMsg.classList.add('hidden');
        logs.forEach(log => {
            const tr = document.createElement('tr');
            
            // Format Time
            const dateStr = new Date(log.Timestamp).toLocaleString();
            
            // Badge style
            let badgeClass = 'badge';
            if (log.Status === 'Active' || log.Status === 'Login') badgeClass += ' active';
            else if (log.Status === 'Inactive' || log.Status === 'Logout') badgeClass += ' inactive';

            tr.innerHTML = `
                <td><strong>${log.Username}</strong></td>
                <td><span class="${badgeClass}">${log.Status}</span></td>
                <td>${dateStr}</td>
            `;
            logsBody.appendChild(tr);
        });
    } catch(e) {
        console.error('Error fetching logs', e);
    }
}
