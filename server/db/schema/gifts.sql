-- Table: gifts

CREATE TABLE IF NOT EXISTS gifts(
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY, 
    virtuous_id VARCHAR(70) UNIQUE NOT NULL, 
    donor_id BIGINT NOT NULL REFERENCES donors(id), -- made it donor_id instead of donor (from the diagram) for clarity
    well_id BIGINT NOT NULL REFERENCES wells_tracker(id), 
    designation VARCHAR(200) NOT NULL, 
    amount NUMERIC(10, 2) NOT NULL, 
    date_received TIMESTAMPTZ NOT NULL, 
    date_created TIMESTAMPTZ NOT NULL
);
