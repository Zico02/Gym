-- Business rules enforced by the database itself, so no code path
-- (script, SQL console, future feature) can bypass the referral rule.

ALTER TABLE "Plan" ADD CONSTRAINT plan_months_match_code CHECK (
  ("code" = 'MONTHLY' AND "months" = 1) OR
  ("code" = 'QUARTERLY' AND "months" = 3) OR
  ("code" = 'YEARLY' AND "months" = 12)
);
ALTER TABLE "Plan" ADD CONSTRAINT plan_price_positive CHECK ("price" >= 0);

ALTER TABLE "Customer" ADD CONSTRAINT customer_dates_order CHECK ("endDate" >= "startDate");

ALTER TABLE "Subscription" ADD CONSTRAINT subscription_confirmed_has_dates CHECK (
  "status" <> 'CONFIRMED' OR
  ("confirmedAt" IS NOT NULL AND "startDate" IS NOT NULL AND "endDate" > "startDate")
);

ALTER TABLE "Referral" ADD CONSTRAINT referral_not_self CHECK ("referrerId" <> "referredId");

ALTER TABLE "RewardLog" ADD CONSTRAINT reward_not_self CHECK ("referrerId" <> "newCustomerId");
ALTER TABLE "RewardLog" ADD CONSTRAINT reward_starts_after_old_end CHECK ("effectiveFrom" >= "oldEndDate");
ALTER TABLE "RewardLog" ADD CONSTRAINT reward_is_one_month CHECK (
  "newEndDate" = ("effectiveFrom" + INTERVAL '1 month')::date
);

CREATE FUNCTION has_confirmed_yearly(customer_id text) RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM "Subscription" s JOIN "Plan" p ON p."id" = s."planId"
    WHERE s."customerId" = customer_id AND s."status" = 'CONFIRMED' AND p."code" = 'YEARLY'
  );
$$;

CREATE FUNCTION referral_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF EXISTS (SELECT 1 FROM "Subscription" WHERE "customerId" = NEW."referredId") THEN
      RAISE EXCEPTION 'REFERRAL_EXISTING_MEMBER: existing members cannot be referred';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM "Subscription" WHERE "customerId" = NEW."referrerId" AND "status" = 'CONFIRMED'
    ) THEN
      RAISE EXCEPTION 'REFERRAL_REFERRER_NOT_MEMBER: the referrer must be an existing customer';
    END IF;
  ELSE
    IF NEW."referrerId" <> OLD."referrerId" OR NEW."referredId" <> OLD."referredId" THEN
      RAISE EXCEPTION 'REFERRAL_IMMUTABLE: a referral cannot be reassigned';
    END IF;
    IF OLD."status" = 'REWARDED' AND NEW."status" <> 'REWARDED' THEN
      RAISE EXCEPTION 'REFERRAL_ALREADY_REWARDED: a rewarded referral is final';
    END IF;
  END IF;

  IF NEW."status" = 'ELIGIBLE' AND NOT has_confirmed_yearly(NEW."referredId") THEN
    RAISE EXCEPTION 'REFERRAL_NOT_ELIGIBLE: the new customer needs a yearly subscription';
  END IF;
  IF NEW."status" = 'REWARDED' AND NOT EXISTS (
    SELECT 1 FROM "RewardLog" WHERE "referralId" = NEW."id"
  ) THEN
    RAISE EXCEPTION 'REFERRAL_REWARD_NOT_LOGGED: a reward must be logged first';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER referral_guard BEFORE INSERT OR UPDATE ON "Referral"
FOR EACH ROW EXECUTE FUNCTION referral_guard();

CREATE FUNCTION reward_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  ref "Referral"%ROWTYPE;
  current_end date;
BEGIN
  SELECT * INTO ref FROM "Referral" WHERE "id" = NEW."referralId" FOR UPDATE;
  IF ref."referrerId" IS DISTINCT FROM NEW."referrerId"
     OR ref."referredId" IS DISTINCT FROM NEW."newCustomerId" THEN
    RAISE EXCEPTION 'REWARD_MISMATCH: reward does not match its referral';
  END IF;
  IF ref."status" <> 'ELIGIBLE' OR NOT has_confirmed_yearly(NEW."newCustomerId") THEN
    RAISE EXCEPTION 'REWARD_NOT_ELIGIBLE: the new customer needs a yearly subscription';
  END IF;
  SELECT "endDate" INTO current_end FROM "Customer" WHERE "id" = NEW."referrerId" FOR NO KEY UPDATE;
  IF current_end IS DISTINCT FROM NEW."oldEndDate" THEN
    RAISE EXCEPTION 'REWARD_STALE_END_DATE: old end date does not match the customer';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER reward_guard BEFORE INSERT ON "RewardLog"
FOR EACH ROW EXECUTE FUNCTION reward_guard();

CREATE FUNCTION reward_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'REWARD_LOG_APPEND_ONLY: reward history cannot be changed';
END $$;

CREATE TRIGGER reward_append_only BEFORE UPDATE OR DELETE ON "RewardLog"
FOR EACH ROW EXECUTE FUNCTION reward_append_only();

-- A sold plan is history: selling a different plan means a new subscription.
CREATE FUNCTION subscription_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."customerId" <> OLD."customerId" OR NEW."planId" <> OLD."planId" THEN
    RAISE EXCEPTION 'SUBSCRIPTION_IMMUTABLE: plan and customer cannot be changed';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER subscription_guard BEFORE UPDATE ON "Subscription"
FOR EACH ROW EXECUTE FUNCTION subscription_guard();
