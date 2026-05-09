const API_URL = 'http://localhost:5000/api';

async function fetchOrgs() {
    const res = await fetch(`${API_URL}/public/organizations`);
    const orgs = await res.json();
    const select = document.getElementById('org-select');
    // Keep first option
    select.innerHTML = '<option value="">Select your organization</option>' + 
        orgs.map(o => `<option value="${o.id}">${o.name}</option>`).join('');
}

async function checkFeature() {
    const orgId = document.getElementById('org-select').value;
    const key = document.getElementById('feature-key').value;
    const resultEl = document.getElementById('result');

    if (!orgId || !key) {
        alert('Please select organization and enter feature key');
        return;
    }

    resultEl.innerHTML = '<div class="spinner" style="margin: 0 auto;"></div>';
    resultEl.classList.remove('hidden', 'badge-success', 'badge-danger');
    resultEl.style.background = 'transparent';

    try {
        const res = await fetch(`${API_URL}/user/check?organization_id=${orgId}&key=${key}`);
        const data = await res.json();
        
        if (data.enabled) {
            resultEl.textContent = `Feature "${key}" is ENABLED for your organization!`;
            resultEl.classList.add('badge-success');
            resultEl.style.background = 'rgba(16, 185, 129, 0.2)';
            resultEl.style.color = '#34d399';
        } else {
            resultEl.textContent = `Feature "${key}" is DISABLED for your organization.`;
            resultEl.classList.add('badge-danger');
            resultEl.style.background = 'rgba(239, 68, 68, 0.2)';
            resultEl.style.color = '#f87171';
        }
    } catch (err) {
        alert('Failed to connect to server');
        resultEl.classList.add('hidden');
    }
}

fetchOrgs();
