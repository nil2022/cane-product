CREATE TABLE IF NOT EXISTS contact_attempts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email varchar(254) NOT NULL,
  ip_hash char(64),
  accepted boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contact_attempts_email_time_idx
  ON contact_attempts (email, created_at DESC) WHERE accepted;

CREATE INDEX IF NOT EXISTS contact_attempts_ip_time_idx
  ON contact_attempts (ip_hash, created_at DESC) WHERE accepted AND ip_hash IS NOT NULL;

CREATE INDEX IF NOT EXISTS contact_attempts_created_at_idx
  ON contact_attempts (created_at);

CREATE OR REPLACE FUNCTION save_contact_enquiry(
  p_name text,
  p_email text,
  p_topic text,
  p_message text,
  p_ip_hash text
) RETURNS TABLE(saved boolean, retry_after integer)
LANGUAGE plpgsql AS $$
DECLARE
  email_lock bigint := hashtextextended('email:' || p_email, 0);
  ip_lock bigint;
  email_oldest timestamptz;
  ip_oldest timestamptz;
  wait_seconds integer := 0;
BEGIN
  IF p_ip_hash IS NOT NULL THEN
    ip_lock := hashtextextended('ip:' || p_ip_hash, 0);
    PERFORM pg_advisory_xact_lock(LEAST(email_lock, ip_lock));
    IF email_lock <> ip_lock THEN
      PERFORM pg_advisory_xact_lock(GREATEST(email_lock, ip_lock));
    END IF;
  ELSE
    PERFORM pg_advisory_xact_lock(email_lock);
  END IF;

  SELECT min(created_at) INTO email_oldest FROM (
    SELECT created_at FROM contact_attempts
    WHERE email = p_email AND accepted AND created_at > now() - interval '1 hour'
    ORDER BY created_at DESC LIMIT 3
  ) recent_email;

  IF (SELECT count(*) FROM contact_attempts
      WHERE email = p_email AND accepted AND created_at > now() - interval '1 hour') >= 3 THEN
    wait_seconds := GREATEST(wait_seconds, CEIL(EXTRACT(EPOCH FROM (email_oldest + interval '1 hour' - now())))::integer);
  END IF;

  IF p_ip_hash IS NOT NULL THEN
    SELECT min(created_at) INTO ip_oldest FROM (
      SELECT created_at FROM contact_attempts
      WHERE ip_hash = p_ip_hash AND accepted AND created_at > now() - interval '10 minutes'
      ORDER BY created_at DESC LIMIT 5
    ) recent_ip;

    IF (SELECT count(*) FROM contact_attempts
        WHERE ip_hash = p_ip_hash AND accepted AND created_at > now() - interval '10 minutes') >= 5 THEN
      wait_seconds := GREATEST(wait_seconds, CEIL(EXTRACT(EPOCH FROM (ip_oldest + interval '10 minutes' - now())))::integer);
    END IF;
  END IF;

  IF wait_seconds > 0 THEN
    INSERT INTO contact_attempts(email, ip_hash, accepted) VALUES (p_email, p_ip_hash, false);
    IF random() < 0.01 THEN
      DELETE FROM contact_attempts WHERE created_at < now() - interval '7 days';
    END IF;
    RETURN QUERY SELECT false, wait_seconds;
    RETURN;
  END IF;

  INSERT INTO contact_attempts(email, ip_hash, accepted) VALUES (p_email, p_ip_hash, true);
  INSERT INTO enquiries(name, email, topic, message)
  VALUES (p_name, p_email, p_topic, p_message);
  IF random() < 0.01 THEN
    DELETE FROM contact_attempts WHERE created_at < now() - interval '7 days';
  END IF;
  RETURN QUERY SELECT true, 0;
END;
$$;
