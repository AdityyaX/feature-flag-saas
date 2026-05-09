const API_URL = 'http://localhost:5000/api';
let token = localStorage.getItem('admin_token');
let isSignup = false;

async function fetchPublicOrgs() {
    const res = await fetch(`${API_URL}/public/organizations`);
    const orgs = await res.json();
    const select = document.getElementById('org-select');
    select.innerHTML = orgs.map(o => `<option value="${o.id}">${o.name}</option>`).join('');
}

function toggleAuthMode() {
    isSignup = !isSignup;
    document.getElementById('auth-title').textContent = isSignup ? 'Admin Signup' : 'Admin Login';
    document.getElementById('auth-btn').textContent = isSignup ? 'Signup' : 'Login';
    document.getElementById('toggle-auth').textContent = isSignup ? 'Already have an account? Login' : 'Need an account? Signup';
    document.getElementById('signup-fields').classList.toggle('hidden', !isSignup);
    if (isSignup) fetchPublicOrgs();
}

async function handleAuth() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const orgId = document.getElementById('org-select').value;
    const errorEl = document.getElementById('auth-error');

    const endpoint = isSignup ? '/auth/signup' : '/auth/login';
    const body = isSignup ? { username, password, organization_id: orgId } : { username, password };

    try {
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await res.json();

        if (res.ok) {
            if (isSignup) {
                isSignup = false;
                toggleAuthMode();
                errorEl.textContent = 'Account created! Please login.';
                errorEl.classList.remove('hidden', 'badge-danger');
                errorEl.classList.add('badge-success');
            } else {
                token = data.token;
                localStorage.setItem('admin_token', token);
                localStorage.setItem('admin_user', JSON.stringify(data.user));
                showDashboard();
            }
        } else {
            errorEl.textContent = data.error;
            errorEl.classList.remove('hidden', 'badge-success');
            errorEl.classList.add('badge-danger');
        }
    } catch (err) {
        errorEl.textContent = 'Server connection failed';
        errorEl.classList.remove('hidden');
    }
}

function showDashboard() {
    document.getElementById('auth-view').classList.add('hidden');
    document.getElementById('dashboard-view').classList.remove('hidden');
    const user = JSON.parse(localStorage.getItem('admin_user'));
    document.getElementById('org-name-display').textContent = `Organization ID: ${user.organization_id}`;
    fetchFlags();
}

async function fetchFlags() {
    const list = document.getElementById('flag-list');
    list.innerHTML = '<div class="loading-overlay"><div class="spinner"></div></div>';

    try {
        const res = await fetch(`${API_URL}/admin/flags`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const flags = await res.json();

        if (flags.length === 0) {
            list.innerHTML = '<div class="empty-state">No feature flags yet. Create your first one above!</div>';
            return;
        }

        list.innerHTML = flags.map(flag => `
            <div class="card">
                <div>
                    <h3 style="font-size: 1.125rem;">${flag.key}</h3>
                    <p style="color: var(--text-muted); font-size: 0.875rem;">${flag.description || 'No description'}</p>
                </div>
                <div class="flex-between gap-2">
                    <span class="badge ${flag.is_enabled ? 'badge-success' : 'badge-danger'}">
                        ${flag.is_enabled ? 'Enabled' : 'Disabled'}
                    </span>
                    <button onclick="toggleFlag(${flag.id}, ${flag.is_enabled})" style="width: auto; padding: 0.4rem 0.8rem; font-size: 0.75rem;">
                        Toggle
                    </button>
                    <button onclick="deleteFlag(${flag.id})" style="width: auto; padding: 0.4rem 0.8rem; font-size: 0.75rem; background: var(--danger);">
                        Delete
                    </button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        list.innerHTML = '<div class="empty-state" style="color: var(--danger);">Failed to load feature flags.</div>';
    }
}

async function createFlag() {
    const key = document.getElementById('flag-key').value;
    const description = document.getElementById('flag-desc').value;
    if (!key) return;

    await fetch(`${API_URL}/admin/flags`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ key, description, is_enabled: false })
    });
    document.getElementById('flag-key').value = '';
    document.getElementById('flag-desc').value = '';
    fetchFlags();
}

async function toggleFlag(id, currentStatus) {
    await fetch(`${API_URL}/admin/flags/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_enabled: !currentStatus })
    });
    fetchFlags();
}

async function deleteFlag(id) {
    if (!confirm('Are you sure?')) return;
    await fetch(`${API_URL}/admin/flags/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchFlags();
}

function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    location.reload();
}

if (token) showDashboard();
else fetchPublicOrgs();  
