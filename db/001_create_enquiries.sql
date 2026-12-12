CREATE TABLE IF NOT EXISTS enquiries (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(80) NOT NULL,
  email varchar(254) NOT NULL,
  topic varchar(40) NOT NULL,
  message varchar(1500) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS enquiries_email_created_at_idx
  ON enquiries (email, created_at DESC);
