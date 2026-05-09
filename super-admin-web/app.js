const API_URL = 'http://localhost:5000/api';
let token = localStorage.getItem('super_admin_token');

async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('login-error');

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (data.token && data.user.role === 'super_admin') {
            token = data.token;
            localStorage.setItem('super_admin_token', token);
            showDashboard();
        } else {
            errorEl.textContent = data.error || 'Access Denied';
            errorEl.classList.remove('hidden');
        }
    } catch (err) {
        errorEl.textContent = 'Server connection failed';
        errorEl.classList.remove('hidden');
    }
}

function logout() {
    localStorage.removeItem('super_admin_token');
    location.reload();
}

function showDashboard() {
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('dashboard-view').classList.remove('hidden');
    fetchOrgs();
}

async function fetchOrgs() {
    const list = document.getElementById('org-list');
    list.innerHTML = '<div class="loading-overlay"><div class="spinner"></div></div>';

    try {
        const res = await fetch(`${API_URL}/super/organizations`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const orgs = await res.json();

        if (orgs.length === 0) {
            list.innerHTML = '<div class="empty-state">No organizations found. Create one above!</div>';
            return;
        }

        list.innerHTML = orgs.map(org => `
            <div class="card">
                <div>
                    <h3 style="font-size: 1.125rem;">${org.name}</h3>
                    <p style="color: var(--text-muted); font-size: 0.875rem;">ID: ${org.id}</p>
                </div>
                <span class="badge badge-success">Active</span>
            </div>
        `).join('');
    } catch (err) {
        list.innerHTML = '<div class="empty-state" style="color: var(--danger);">Failed to load organizations.</div>';
    }
}

async function createOrg() {
    const name = document.getElementById('new-org-name').value;
    if (!name) return;

    await fetch(`${API_URL}/super/organizations`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name })
    });
    document.getElementById('new-org-name').value = '';
    fetchOrgs();
}

if (token) {
    showDashboard();
}
