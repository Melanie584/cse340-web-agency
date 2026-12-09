import pool from './db.js';

export async function getAdminStats() {
    const query = `
        SELECT
            (SELECT COUNT(*) FROM users) AS total_users,

            (SELECT COUNT(*) FROM users
                WHERE role = 'client') AS total_clients,

            (SELECT COUNT(*) FROM users
                WHERE role = 'developer') AS total_developers,

            (SELECT COUNT(*) FROM services) AS total_services,

            (SELECT COUNT(*) FROM project_requests) AS total_projects,

            (SELECT COUNT(*) FROM project_requests
                WHERE status = 'submitted') AS pending_projects,

            (SELECT COUNT(*) FROM project_requests
                WHERE status = 'in_progress') AS active_projects,

            (SELECT COUNT(*) FROM project_requests
                WHERE status = 'completed') AS completed_projects
    `;

    const result = await pool.query(query);

    return result.rows[0];
}