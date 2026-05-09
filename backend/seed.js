const db = require('./db');
const bcrypt = require('bcryptjs');

console.log('Seeding database...');

try {
    const orgResult = db.prepare('INSERT INTO organizations (name) VALUES (?)').run('Demo Org');
    const orgId = orgResult.lastInsertRowid;

    const passHash = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO users (username, password_hash, role, organization_id) VALUES (?, ?, ?, ?)')
        .run('demo_admin', passHash, 'admin', orgId);

    db.prepare('INSERT INTO feature_flags (key, description, is_enabled, organization_id) VALUES (?, ?, ?, ?)')
        .run('beta_access', 'Enables beta features for users', 1, orgId);

    console.log('Database seeded successfully!');
    console.log('Demo Org ID:', orgId);
    console.log('Demo Admin: demo_admin / admin123');
    console.log('Demo Flag: beta_access (Enabled)');
} catch (err) {
    console.log('Database already seeded or error occurred:', err.message);
}
