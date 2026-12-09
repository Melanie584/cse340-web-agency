import pool from './db.js';

export async function createProjectRequest(
    clientId, serviceId, projectName, description
) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const query = `
            INSERT INTO project_requests
                (client_id, service_id, project_name, description)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;

        const result = await client.query(query, [
            clientId,
            serviceId,
            projectName,
            description
        ]);

        const project = result.rows[0];

        await client.query(`
            INSERT INTO project_history
                (request_id, changed_by, status, notes)
            VALUES ($1, $2, $3, $4)
        `, [
            project.request_id,
            clientId,
            'submitted',
            'Project request submitted'
        ]);

        await client.query('COMMIT');

        return project;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

export async function getClientProjects(clientId) {
    const query = `
        SELECT p.*, s.service_name
        FROM project_requests p
        LEFT JOIN services s
            ON p.service_id = s.service_id
        WHERE p.client_id = $1
        ORDER BY p.created_at DESC
    `;

    const result = await pool.query(query, [clientId]);
    return result.rows;
}

export async function getClientProjectById(requestId, clientId) {
    const query = `
        SELECT p.*, s.service_name
        FROM project_requests p
        LEFT JOIN services s
            ON p.service_id = s.service_id
        WHERE p.request_id = $1 AND p.client_id = $2
    `;

    const result = await pool.query(query, [requestId, clientId]);
    return result.rows[0];
}

export async function updateProjectRequest(
    requestId, clientId, serviceId, projectName, description
) {
    const query = `
        UPDATE project_requests
        SET service_id = $1,
            project_name = $2,
            description = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE request_id = $4
            AND client_id = $5
            AND status = 'submitted'
        RETURNING *
    `;

    const result = await pool.query(query, [
        serviceId,
        projectName,
        description,
        requestId,
        clientId
    ]);

    return result.rows[0];
}

export async function deleteProjectRequest(requestId, clientId) {
    const query = `
        DELETE FROM project_requests
        WHERE request_id = $1
            AND client_id = $2
            AND status = 'submitted'
        RETURNING request_id
    `;

    const result = await pool.query(query, [requestId, clientId]);
    return result.rows[0];
}

export async function getAllProjects() {
    const query = `
        SELECT p.*,
            s.service_name,
            c.full_name AS client_name,
            d.full_name AS developer_name
        FROM project_requests p
        LEFT JOIN services s
            ON p.service_id = s.service_id
        JOIN users c
            ON p.client_id = c.user_id
        LEFT JOIN users d
            ON p.developer_id = d.user_id
        ORDER BY p.created_at DESC
    `;

    const result = await pool.query(query);
    return result.rows;
}

export async function getProjectById(requestId) {
    const query = `
        SELECT p.*,
            s.service_name,
            c.full_name AS client_name,
            d.full_name AS developer_name
        FROM project_requests p
        LEFT JOIN services s
            ON p.service_id = s.service_id
        JOIN users c
            ON p.client_id = c.user_id
        LEFT JOIN users d
            ON p.developer_id = d.user_id
        WHERE p.request_id = $1
    `;

    const result = await pool.query(query, [requestId]);
    return result.rows[0];
}

export async function updateProjectManagement(
    requestId, developerId, status, adminId, notes
) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        if (developerId !== null) {
            const developer = await client.query(`
                SELECT user_id
                FROM users
                WHERE user_id = $1 AND role = 'developer'
                FOR SHARE
            `, [developerId]);

            if (developer.rows.length === 0) {
                await client.query('ROLLBACK');
                return null;
            }
        }

        const query = `
            UPDATE project_requests
            SET developer_id = $1,
                status = $2,
                updated_at = CURRENT_TIMESTAMP
            WHERE request_id = $3
            RETURNING *
        `;

        const result = await client.query(query, [
            developerId,
            status,
            requestId
        ]);

        const project = result.rows[0];

        if (!project) {
            await client.query('ROLLBACK');
            return null;
        }

        await client.query(`
            INSERT INTO project_history
                (request_id, changed_by, status, notes)
            VALUES ($1, $2, $3, $4)
        `, [
            requestId,
            adminId,
            status,
            notes
        ]);

        await client.query('COMMIT');

        return project;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

export async function getDeveloperProjects(developerId) {
    const query = `
        SELECT p.*,
            s.service_name,
            c.full_name AS client_name
        FROM project_requests p
        LEFT JOIN services s
            ON p.service_id = s.service_id
        JOIN users c
            ON p.client_id = c.user_id
        WHERE p.developer_id = $1
        ORDER BY p.created_at DESC
    `;

    const result = await pool.query(query, [developerId]);
    return result.rows;
}

export async function updateDeveloperProject(
    requestId, developerId, status, notes
) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const query = `
            UPDATE project_requests
            SET status = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE request_id = $2
                AND developer_id = $3
                AND (
                    (status = 'under_review' AND $1 = 'in_progress')
                    OR
                    (status = 'in_progress' AND $1 = 'completed')
                )
            RETURNING *
        `;

        const result = await client.query(query, [
            status,
            requestId,
            developerId
        ]);

        const project = result.rows[0];

        if (!project) {
            await client.query('ROLLBACK');
            return null;
        }

        await client.query(`
            INSERT INTO project_history
                (request_id, changed_by, status, notes)
            VALUES ($1, $2, $3, $4)
        `, [
            requestId,
            developerId,
            status,
            notes
        ]);

        await client.query('COMMIT');

        return project;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

export async function getProjectHistory(requestId, clientId) {
    const query = `
        SELECT h.*,
            u.full_name AS changed_by_name
        FROM project_history h
        JOIN project_requests p
            ON h.request_id = p.request_id
        LEFT JOIN users u
            ON h.changed_by = u.user_id
        WHERE h.request_id = $1
            AND p.client_id = $2
        ORDER BY h.changed_at ASC, h.history_id ASC
    `;

    const result = await pool.query(query, [
        requestId,
        clientId
    ]);

    return result.rows;
}