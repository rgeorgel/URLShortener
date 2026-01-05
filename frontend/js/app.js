const API_BASE = '/api';

const state = {
    user: null,
    token: null,
    currentView: 'home',
    lastCreatedShortCode: null,
    returnToView: 'home'
};

function init() {
    loadUserFromStorage();
    updateUI();
    attachEventListeners();
}

function loadUserFromStorage() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
        state.token = token;
        state.user = JSON.parse(user);
    }
}

function saveUserToStorage(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    state.token = token;
    state.user = user;
}

function clearUserFromStorage() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    state.token = null;
    state.user = null;
}

function updateUI() {
    const navActions = document.getElementById('navActions');
    const navUser = document.getElementById('navUser');
    const userName = document.getElementById('userName');

    if (state.user) {
        navActions.classList.add('hidden');
        navUser.classList.remove('hidden');
        userName.textContent = state.user.name;
    } else {
        navActions.classList.remove('hidden');
        navUser.classList.add('hidden');
    }
}

function showView(viewName) {
    document.querySelectorAll('.view').forEach(view => view.classList.add('hidden'));
    const targetView = document.getElementById(`${viewName}View`);
    if (targetView) {
        targetView.classList.remove('hidden');
        state.currentView = viewName;
    }
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.remove('hidden');

    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}

async function apiRequest(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(data?.message || 'An error occurred');
    }

    return data;
}

function attachEventListeners() {
    document.getElementById('loginBtn').addEventListener('click', () => showView('login'));
    document.getElementById('registerBtn').addEventListener('click', () => showView('register'));
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('myUrlsBtn').addEventListener('click', handleMyUrls);
    document.getElementById('backToHomeBtn').addEventListener('click', () => showView('home'));
    document.getElementById('backFromAnalyticsBtn').addEventListener('click', handleBackFromAnalytics);

    document.getElementById('switchToRegister').addEventListener('click', (e) => {
        e.preventDefault();
        showView('register');
    });

    document.getElementById('switchToLogin').addEventListener('click', (e) => {
        e.preventDefault();
        showView('login');
    });

    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('shortenBtn').addEventListener('click', handleShortenUrl);
    document.getElementById('copyBtn').addEventListener('click', handleCopyUrl);

    document.getElementById('originalUrl').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleShortenUrl();
        }
    });
}

async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        saveUserToStorage(response.token, { name: response.name, email: response.email });
        updateUI();
        showView('home');
        showNotification('Logged in successfully!');
        document.getElementById('loginForm').reset();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;

    try {
        const response = await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password })
        });

        saveUserToStorage(response.token, { name: response.name, email: response.email });
        updateUI();
        showView('home');
        showNotification('Account created successfully!');
        document.getElementById('registerForm').reset();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function handleLogout() {
    clearUserFromStorage();
    updateUI();
    showView('home');
    showNotification('Logged out successfully!');
}

async function handleShortenUrl() {
    const originalUrl = document.getElementById('originalUrl').value.trim();

    if (!originalUrl) {
        showNotification('Please enter a URL', 'error');
        return;
    }

    try {
        const response = await apiRequest('/url', {
            method: 'POST',
            body: JSON.stringify({ originalUrl })
        });

        state.lastCreatedShortCode = response.shortCode;

        const shortUrl = `${window.location.origin}/${response.shortCode}`;
        document.getElementById('shortUrl').value = shortUrl;
        document.getElementById('result').classList.remove('hidden');

        const analyticsLink = document.getElementById('viewAnalyticsLink');
        analyticsLink.onclick = (e) => {
            e.preventDefault();
            loadAnalytics(response.shortCode);
        };

        showNotification('URL shortened successfully!');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function handleCopyUrl() {
    const shortUrl = document.getElementById('shortUrl');
    shortUrl.select();
    document.execCommand('copy');
    showNotification('URL copied to clipboard!');
}

async function handleMyUrls() {
    if (!state.user) {
        showNotification('Please login to view your URLs', 'error');
        showView('login');
        return;
    }

    try {
        const urls = await apiRequest('/url/my-urls');
        displayUserUrls(urls);
        showView('myUrls');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function displayUserUrls(urls) {
    const urlsList = document.getElementById('urlsList');

    if (urls.length === 0) {
        urlsList.innerHTML = `
            <div class="empty-state">
                <p>You haven't created any URLs yet.</p>
            </div>
        `;
        return;
    }

    urlsList.innerHTML = urls.map(url => {
        const shortUrl = `${window.location.origin}/${url.shortCode}`;
        const date = new Date(url.createdAt).toLocaleDateString();

        return `
            <div class="url-card">
                <div class="url-card-header">
                    <div class="url-info">
                        <h3>${shortUrl}</h3>
                        <p>${url.originalUrl}</p>
                    </div>
                </div>
                <div class="url-stats">
                    <div class="stat">
                        <span class="stat-label">Clicks</span>
                        <span class="stat-value">${url.clickCount}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Created</span>
                        <span class="stat-value">${date}</span>
                    </div>
                    <div class="stat">
                        <button class="btn btn-primary" onclick="loadAnalytics('${url.shortCode}')">
                            View Analytics
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

async function loadAnalytics(shortCode) {
    state.returnToView = state.currentView;

    try {
        const analytics = await apiRequest(`/url/${shortCode}/analytics`);
        displayAnalytics(analytics);
        showView('analytics');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function displayAnalytics(analytics) {
    const analyticsContent = document.getElementById('analyticsContent');
    const shortUrl = `${window.location.origin}/${analytics.shortCode}`;
    const createdDate = new Date(analytics.createdAt).toLocaleDateString();

    let clicksTableHtml = '';
    if (analytics.recentClicks.length > 0) {
        const rows = analytics.recentClicks.map(click => {
            const clickDate = new Date(click.clickedAt).toLocaleString();
            return `
                <tr>
                    <td>${clickDate}</td>
                    <td>${click.referrer || 'Direct'}</td>
                    <td>${click.userAgent || 'Unknown'}</td>
                </tr>
            `;
        }).join('');

        clicksTableHtml = `
            <div class="clicks-table">
                <h3>Recent Clicks (Last 50)</h3>
                <div class="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Date & Time</th>
                                <th>Referrer</th>
                                <th>User Agent</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } else {
        clicksTableHtml = `
            <div class="empty-state">
                <p>No clicks yet for this URL.</p>
            </div>
        `;
    }

    analyticsContent.innerHTML = `
        <div class="analytics-summary">
            <div class="analytics-card">
                <h3>Short URL</h3>
                <p style="font-size: 1rem; word-break: break-all;">${shortUrl}</p>
            </div>
            <div class="analytics-card">
                <h3>Original URL</h3>
                <p style="font-size: 1rem; word-break: break-all;">${analytics.originalUrl}</p>
            </div>
            <div class="analytics-card">
                <h3>Total Clicks</h3>
                <p>${analytics.totalClicks}</p>
            </div>
            <div class="analytics-card">
                <h3>Created</h3>
                <p style="font-size: 1rem;">${createdDate}</p>
            </div>
        </div>
        ${clicksTableHtml}
    `;
}

function handleBackFromAnalytics() {
    showView(state.returnToView);
}

document.addEventListener('DOMContentLoaded', init);
