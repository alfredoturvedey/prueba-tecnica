CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	password VARCHAR(255) NOT NULL
);

CREATE TABLE cards (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    card_number VARCHAR(4) NOT NULL,   -- Solo últimos 4 dígitos (ficticio)
    owner VARCHAR(100) NOT NULL,
    expiration_date VARCHAR(7) NOT NULL,       -- Formato MM/YYYY
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id),
    card_id INT NOT NULL REFERENCES cards(id),
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) NOT NULL,          -- 'aprobado' o 'rechazado'
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);