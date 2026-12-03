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