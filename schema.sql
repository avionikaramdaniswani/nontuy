BEGIN;
CREATE TABLE IF NOT EXISTS public."user" (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 username text UNIQUE NOT NULL,
 email text UNIQUE NOT NULL,
 password_hash text NOT NULL,
 library jsonb NOT NULL DEFAULT '{"saved":[],"time":{}}',
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.nontuy_session (
 token_hash text PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
ALTER TABLE public."user" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nontuy_session ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."user",public.nontuy_session FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT FROM pg_roles WHERE rolname='anon') THEN
 REVOKE ALL ON public."user",public.nontuy_session FROM anon, authenticated;
 END IF;
END $$;
COMMIT;
