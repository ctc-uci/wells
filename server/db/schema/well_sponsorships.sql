-- Table: well_sponsorships

CREATE TABLE IF NOT EXISTS well_sponsorships (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    well_id BIGINT NULL REFERENCES wells_tracker(id), 
    donor_id BIGINT NOT NULL REFERENCES donors(id), 
    display_name TEXT NOT NULL
);
