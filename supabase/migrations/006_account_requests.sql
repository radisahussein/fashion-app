-- People ask for an account on the public homepage. Sign-ups stay off; the owner reads this table
-- in the Supabase dashboard and adds each person under Authentication.
CREATE TABLE account_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- One row per address, so asking twice adds nothing.
CREATE UNIQUE INDEX account_requests_email_idx ON account_requests (lower(email));

ALTER TABLE account_requests ENABLE ROW LEVEL SECURITY;

-- A visitor may add a request and never read one back. No select policy exists on purpose.
CREATE POLICY "anyone_can_request_an_account"
  ON account_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- The public key can write this table without going through the form, so the database caps it:
-- past 30 new requests in an hour it refuses more, keeping storage bounded under a flood. A flood can
-- use up the hour's allowance and turn real visitors away until it passes.
-- SECURITY DEFINER because visitors have no select policy, so a plain count would always read 0.
-- The trigger stamps created_at itself: the public key may set any column, and a request dated in the
-- past would dodge the count while one dated in the future would block every real request for good.
CREATE FUNCTION account_requests_hourly_cap() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.created_at := now();
  IF (SELECT count(*) FROM account_requests WHERE created_at > now() - interval '1 hour') >= 30 THEN
    RAISE EXCEPTION 'Too many account requests this hour' USING ERRCODE = '54000';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER account_requests_hourly_cap
  BEFORE INSERT ON account_requests
  FOR EACH ROW EXECUTE FUNCTION account_requests_hourly_cap();
