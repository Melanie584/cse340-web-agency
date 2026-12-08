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