-- Table: donors

CREATE TABLE IF NOT EXISTS donors (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    virtuous_id VARCHAR(70) UNIQUE NOT NULL,
    donor_name TEXT NOT NULL,
    email TEXT NULL, 
    phone TEXT NULL,
    address TEXT NULL,
    date_created TIMESTAMPTZ NOT NULL,
    created_by BIGINT NULL REFERENCES wells_user(id)    -- used wells_user instead of public.users
);
