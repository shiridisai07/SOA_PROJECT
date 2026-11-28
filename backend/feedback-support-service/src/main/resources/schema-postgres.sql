-- PostgreSQL DDL matching Spring Data JPA entities StationFeedback & SupportTicket
-- Run in pgAdmin (ev_charging_db) OR let Hibernate auto-create via spring.jpa.hibernate.ddl-auto=update

CREATE TABLE IF NOT EXISTS station_feedback (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    user_name VARCHAR(255),
    station_id BIGINT,
    station_name VARCHAR(255),
    rating INTEGER DEFAULT 5,
    category VARCHAR(255),
    comment VARCHAR(1000),
    helpful_count INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'PUBLISHED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS support_tickets (
    id BIGSERIAL PRIMARY KEY,
    ticket_number VARCHAR(255) UNIQUE,
    user_id BIGINT,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    station_id BIGINT,
    station_name VARCHAR(255),
    category VARCHAR(255),
    priority VARCHAR(50) DEFAULT 'MEDIUM',
    subject VARCHAR(255),
    description VARCHAR(1500),
    status VARCHAR(50) DEFAULT 'OPEN',
    admin_reply VARCHAR(1000),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
