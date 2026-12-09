import pool from './db.js';

export async function createUser(fullname, email, passwordhashing) {
    const query = `
    INSERT INTO users (full_name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING user_id, full_name, email, role
    `;

    const result = await pool.query(query, [fullname, email, passwordhashing]);
    return result.rows[0];
}

export async function findUserByEmail(email) {
    const query = `
        SELECT user_id, full_name, email, password_hash, role
        FROM users
        WHERE email = $1
    `;

    const result = await pool.query(query, [email]);
    return result.rows[0];
}

export async function getAllDevelopers() {
    const query = `
        SELECT user_id, full_name, email
        FROM users
        WHERE role = 'developer'
        ORDER BY full_name
    `;

    const result = await pool.query(query);
    return result.rows;
}

export async function getAllUsers() {
    const query = `
        SELECT user_id, full_name, email, role, created_at
        FROM users
        ORDER BY user_id
    `;

    const result = await pool.query(query);
    return result.rows;
}

export async function updateUserRole(userId, role, adminId) {
    const query = `
        UPDATE users
        SET role = $1
        WHERE user_id = $2
            AND user_id <> $3
            AND (
                role = $1
                OR NOT EXISTS (
                    SELECT 1
                    FROM project_requests
                    WHERE client_id = users.user_id
                        OR developer_id = users.user_id
                )
            )
        RETURNING user_id, full_name, email, role
    `;

    const result = await pool.query(query, [
        role,
        userId,
        adminId
    ]);

    return result.rows[0];
}

export async function getUserById(userId) {
    const query = `
        SELECT user_id, full_name, email, role
        FROM users
        WHERE user_id = $1
    `;

    const result = await pool.query(query, [userId]);

    return result.rows[0];
}