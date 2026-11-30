DROP TABLE IF EXISTS wells_checklist CASCADE;
DROP TYPE IF EXISTS checklist_status;

CREATE TYPE checklist_status AS ENUM ('Pending', 'Completed', 'Skipped');

CREATE TABLE wells_checklist (
  id BIGSERIAL PRIMARY KEY,
  well_id BIGINT NOT NULL,
  template_id BIGINT NOT NULL,
  UNIQUE (well_id, template_id),
  step_order INT NOT NULL,
  status checklist_status NOT NULL,
  completed_at TIMESTAMP,
  completed_by BIGINT,
  note TEXT,
  date_created TIMESTAMP NOT NULL,
  CHECK (status <> 'Completed' OR (completed_at IS NOT NULL AND completed_by IS NOT NULL)),

  FOREIGN KEY (well_id)
    REFERENCES wells_tracker(id),

  FOREIGN KEY (template_id)
    REFERENCES checklist_templates(id),

  FOREIGN KEY (completed_by)
    REFERENCES wells_user(id)
);
