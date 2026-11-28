-- PostgreSQL DDL matching Spring Data JPA entity com.evcharging.reservationservice.entity.Reservation
-- Run in pgAdmin (ev_charging_db) OR let Hibernate auto-create via spring.jpa.hibernate.ddl-auto=update

CREATE TABLE IF NOT EXISTS reservations (
    id BIGSERIAL PRIMARY KEY,
    reservation_code VARCHAR(255) UNIQUE,
    user_id BIGINT,
    user_name VARCHAR(255),
    station_id BIGINT,
    station_name VARCHAR(255),
    location VARCHAR(255),
    charger_slot_id INTEGER DEFAULT 1,
    vehicle_model VARCHAR(255),
    connector_type VARCHAR(255),
    requested_power_kw DOUBLE PRECISION,
    scheduled_date VARCHAR(50),
    start_time VARCHAR(50),
    duration_minutes INTEGER DEFAULT 45,
    estimated_cost DOUBLE PRECISION DEFAULT 0.0,
    notes VARCHAR(500),
    status VARCHAR(50) DEFAULT 'CONFIRMED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
