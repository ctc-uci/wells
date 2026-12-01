
DROP TABLE IF EXISTS wells_user CASCADE;
DROP TYPE IF EXISTS role_enum;
DROP TYPE IF EXISTS status_enum;

CREATE TYPE role_enum AS ENUM('Viewer', 'Editor', 'Admin', 'Super Admin');
CREATE TYPE status_enum AS ENUM('Active', 'Deactivated');

CREATE TABLE IF NOT EXISTS wells_user 
(
    id BIGSERIAL PRIMARY KEY,
    firebase_uid TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    role role_enum NOT NULL,
    first_name varchar(70) NOT NULL,
    last_name varchar(70) NOT NULL,
    status status_enum NOT NULL,
    created_by BIGINT REFERENCES wells_user(id)
);