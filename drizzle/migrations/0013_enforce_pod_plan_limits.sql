CREATE OR REPLACE FUNCTION public.enforce_pod_membership_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  plan text;
  cap integer;
  used integer;
BEGIN
  -- Rejoining an existing pod must remain a no-op, even at the plan cap.
  IF EXISTS (
    SELECT 1 FROM public.pod_members
    WHERE pod_id = NEW.pod_id AND user_id = NEW.user_id
  ) THEN
    RETURN NEW;
  END IF;

  -- All membership paths lock the same profile row, serializing concurrent joins.
  SELECT CASE
    WHEN trial_ends_at > now() THEN 'Max'
    WHEN tier_expires_at > now() THEN tier
    ELSE 'Free'
  END
  INTO plan
  FROM public.profiles
  WHERE id = NEW.user_id
  FOR UPDATE;

  cap := CASE plan WHEN 'Max' THEN NULL WHEN 'Pro' THEN 10 ELSE 3 END;
  IF cap IS NULL THEN RETURN NEW; END IF;

  SELECT count(*) INTO used
  FROM public.pod_members
  WHERE user_id = NEW.user_id;

  IF used >= cap THEN
    IF plan = 'Pro' THEN
      RAISE EXCEPTION 'Pro plan includes up to 10 study pods. Upgrade to Max for unlimited pods.';
    ELSE
      RAISE EXCEPTION 'Free plan includes up to 3 study pods. Upgrade to Pro for 10 or Max for unlimited pods.';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER pod_members_enforce_plan_limit
BEFORE INSERT ON public.pod_members
FOR EACH ROW
EXECUTE FUNCTION public.enforce_pod_membership_limit();