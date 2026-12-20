-- Log every user out of every dashboard for the Dec 18 release (runs once via db:migrate).
-- Guarded so PGLite/preview databases without the auth schema do not fail.
do $$
begin
  if to_regclass('public.session') is not null then
    delete from "session";
  end if;
end
$$;
