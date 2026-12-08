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