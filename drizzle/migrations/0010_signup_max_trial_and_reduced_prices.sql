ALTER TABLE public.profiles ADD COLUMN trial_ends_at timestamptz;
COMMENT ON COLUMN public.profiles.trial_ends_at IS 'Server-assigned, one-time 72-hour Max trial for new signups; never reset on login.';
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.profiles(id,full_name,avatar_url,tier,trial_ends_at)
 VALUES(NEW.id,COALESCE(NEW.raw_user_meta_data->>'full_name',NEW.raw_user_meta_data->>'name',''),NEW.raw_user_meta_data->>'avatar_url','Free',now()+interval '72 hours')
 ON CONFLICT(id) DO NOTHING;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.protect_profile_tier() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF current_user IN ('authenticated','anon') THEN
  IF TG_OP='INSERT' THEN
   NEW.tier:='Free'; NEW.tier_expires_at:=NULL; NEW.trial_ends_at:=NULL;
  ELSE
   IF NEW.id IS DISTINCT FROM OLD.id THEN RAISE EXCEPTION 'Profile identity cannot be changed'; END IF;
   NEW.tier:=OLD.tier; NEW.tier_expires_at:=OLD.tier_expires_at; NEW.trial_ends_at:=OLD.trial_ends_at;
  END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.enforce_recording_quota() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE plan text; cap integer; used integer;
BEGIN
 IF NEW.audio_url IS NULL THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' AND OLD.audio_url IS NOT NULL THEN RETURN NEW; END IF;
 SELECT CASE WHEN trial_ends_at>now() THEN 'Max' WHEN tier_expires_at>now() THEN tier ELSE 'Free' END INTO plan FROM public.profiles WHERE id=NEW.created_by FOR UPDATE;
 cap:=CASE plan WHEN 'Pro' THEN 200 WHEN 'Max' THEN NULL ELSE 20 END;
 IF cap IS NULL THEN RETURN NEW; END IF;
 SELECT count(*) INTO used FROM public.notes WHERE created_by=NEW.created_by AND audio_url IS NOT NULL;
 IF used>=cap THEN RAISE EXCEPTION 'Saved recording limit reached. Delete a recording or upgrade.'; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.apply_verified_payment(_reference text,_user_id uuid,_item text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _tier text; _months integer; _amount integer; _profile public.profiles; _existing public.payments; _expires timestamptz;
BEGIN
 CASE _item WHEN 'pro_monthly' THEN _tier:='Pro'; _months:=1; _amount:=1500;
 WHEN 'max_monthly' THEN _tier:='Max'; _months:=1; _amount:=3000;
 WHEN 'pro_semester' THEN _tier:='Pro'; _months:=3; _amount:=3600;
 WHEN 'max_semester' THEN _tier:='Max'; _months:=3; _amount:=7200;
 ELSE RAISE EXCEPTION 'Invalid payment item'; END CASE;
 PERFORM pg_advisory_xact_lock(hashtextextended(_reference,0));
 SELECT * INTO _existing FROM public.payments WHERE reference=_reference;
 IF FOUND THEN
  IF _existing.user_id<>_user_id OR _existing.item<>_item THEN RAISE EXCEPTION 'Payment details mismatch'; END IF;
  RETURN jsonb_build_object('ok',true,'tier',_existing.tier,'already',true);
 END IF;
 SELECT * INTO _profile FROM public.profiles WHERE id=_user_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Payment account not found'; END IF;
 _expires:=CASE WHEN _profile.tier=_tier AND _profile.tier_expires_at>now() THEN _profile.tier_expires_at ELSE now() END+make_interval(months=>_months);
 INSERT INTO public.payments(reference,user_id,item,tier,months,amount) VALUES(_reference,_user_id,_item,_tier,_months,_amount);
 UPDATE public.profiles SET tier=_tier,tier_expires_at=_expires WHERE id=_user_id;
 RETURN jsonb_build_object('ok',true,'tier',_tier,'already',false);
END $$;
REVOKE ALL ON FUNCTION public.apply_verified_payment(text,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_verified_payment(text,uuid,text) TO service_role;