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

export async function getServiceById(serviceId) {
    const query = `
        SELECT service_id, service_name, description, price
        FROM services
        WHERE service_id = $1
    `;

    const result = await pool.query(query, [serviceId]);
    return result.rows[0];
}

export async function createService(serviceName, description, price) {
    const query = `
        INSERT INTO services (service_name, description, price)
        VALUES ($1, $2, $3)
        RETURNING *
    `;

    const result = await pool.query(query, [
        serviceName, description, price
    ]);

    return result.rows[0];
}

export async function updateService(serviceId, serviceName, description, price) {
    const query = `
        UPDATE services
        SET service_name = $1, description = $2, price = $3
        WHERE service_id = $4
        RETURNING *
    `;

    const result = await pool.query(query, [
        serviceName, description, price, serviceId
    ]);

    return result.rows[0];
}

export async function deleteService(serviceId) {
    const query = `
        DELETE FROM services
        WHERE service_id = $1
        RETURNING service_id
    `;

    const result = await pool.query(query, [serviceId]);
    return result.rows[0];
}