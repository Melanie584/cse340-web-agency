import pool from './db.js';

export async function getAllServices() {
    const query = `
        SELECT service_id, service_name, description, price
        FROM services
        ORDER BY service_id
    `;

    const result = await pool.query(query);
    return result.rows;
}