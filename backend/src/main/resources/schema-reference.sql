-- Тази схема е само за референция / ръчно създаване на базата.
-- В приложението Hibernate (ddl-auto: update) я генерира автоматично при първо стартиране.
-- Полезна е, ако искаш да прегледаш структурата или да я приложиш ръчно в продукция.

CREATE DATABASE IF NOT EXISTS autoservice_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE autoservice_db;

CREATE TABLE service_centers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255),
    phone VARCHAR(50),
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at DATETIME
);

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'OWNER',
    service_center_id BIGINT NOT NULL,
    FOREIGN KEY (service_center_id) REFERENCES service_centers(id)
);

CREATE TABLE clients (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    created_at DATETIME,
    service_center_id BIGINT NOT NULL,
    FOREIGN KEY (service_center_id) REFERENCES service_centers(id),
    INDEX idx_clients_service_center (service_center_id)
);

CREATE TABLE vehicles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    plate_number VARCHAR(20) NOT NULL,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    vin VARCHAR(50),
    current_mileage INT,
    estimated_yearly_mileage INT DEFAULT 15000,
    client_id BIGINT NOT NULL,
    service_center_id BIGINT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES clients(id),
    FOREIGN KEY (service_center_id) REFERENCES service_centers(id),
    INDEX idx_vehicles_service_center (service_center_id),
    INDEX idx_vehicles_client (client_id),
    INDEX idx_vehicles_plate (plate_number)
);

CREATE TABLE service_visits (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    visit_date DATE NOT NULL,
    description TEXT,
    mileage_at_visit INT,
    next_service_date DATE,
    next_service_mileage INT,
    triggered_by_reminder BOOLEAN DEFAULT FALSE,
    vehicle_id BIGINT NOT NULL,
    service_center_id BIGINT NOT NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (service_center_id) REFERENCES service_centers(id),
    INDEX idx_visits_vehicle (vehicle_id),
    INDEX idx_visits_service_center (service_center_id)
);

CREATE TABLE reminders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    due_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL,
    sent_channel VARCHAR(20),
    sent_at DATETIME,
    resulted_in_visit BOOLEAN DEFAULT FALSE,
    vehicle_id BIGINT NOT NULL,
    service_center_id BIGINT NOT NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (service_center_id) REFERENCES service_centers(id),
    INDEX idx_reminders_status_date (status, due_date),
    INDEX idx_reminders_service_center (service_center_id)
);
