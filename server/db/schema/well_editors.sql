CREATE TABLE IF NOT EXISTS well_editors (
  well_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  assigned_by BIGINT NOT NULL,
  date_created TIMESTAMPTZ NOT NULL DEFAULT now(),

  PRIMARY KEY(well_id, user_id),
  
  FOREIGN KEY (well_id)
    REFERENCES wells_tracker(id),

  FOREIGN KEY (user_id)
    REFERENCES wells_user(id),
  
  FOREIGN KEY (assigned_by)
    REFERENCES wells_user(id)

  
);