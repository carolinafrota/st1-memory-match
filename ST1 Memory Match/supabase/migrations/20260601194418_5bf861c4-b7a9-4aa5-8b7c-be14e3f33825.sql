-- Drop overly-permissive DELETE policy and revoke DELETE privilege
DROP POLICY IF EXISTS "Public can delete leads" ON public.leads;
REVOKE DELETE ON public.leads FROM anon, authenticated;

-- Restrict UPDATE to only the "ganhou" column via column-level privileges.
-- RLS policy still required for UPDATE; column grants enforce the column scope.
DROP POLICY IF EXISTS "Public can update leads" ON public.leads;
REVOKE UPDATE ON public.leads FROM anon, authenticated;
GRANT UPDATE (ganhou) ON public.leads TO anon, authenticated;

CREATE POLICY "Public can update leads ganhou"
ON public.leads
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Keep service_role full access for admin/server-side operations
GRANT ALL ON public.leads TO service_role;