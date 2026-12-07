CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY, 
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL, 
    password_hash TEXT NOT NULL, 
    role VARCHAR(20) NOT NULL DEFAULT 'client', 
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (role IN ('client', 'developer', 'admin'))
);

CREATE TABLE IF NOT EXISTS services (
    service_id SERIAL PRIMARY KEY,
    service_name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS project_requests (
    request_id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    developer_id INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    service_id INTEGER REFERENCES services(service_id) ON DELETE SET NULL,
    project_name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'submitted',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (status IN ('submitted', 'under_review', 'in_progress', 'completed'))
);

CREATE TABLE IF NOT EXISTS project_history (
    history_id SERIAL PRIMARY KEY,
    request_id INTEGER NOT NULL REFERENCES project_requests(request_id) ON DELETE CASCADE,
    changed_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL,
    notes TEXT,
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (status IN ('submitted', 'under_review', 'in_progress', 'completed'))
);