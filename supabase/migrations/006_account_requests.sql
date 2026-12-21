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
