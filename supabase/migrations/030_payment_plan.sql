-- Migration 030: Deposit + Balance payment plans
-- Run in: Supabase Dashboard → SQL Editor
--
-- Payment-plan fields live inside itineraries.pricing (JSONB), next to the
-- existing payment tracking fields — no new columns. See utils/paymentPlan.js.
--
-- 1. Every existing booking gets payment_plan = 'full' (unchanged behaviour).
-- 2. The old single Bhutan Payments link (pricing.bhutan_payments_url) moves
--    into the new per-payment fields: balance link if the booking is fully
--    paid, deposit link otherwise.
--
-- The app treats a missing payment_plan as 'full' and still reads the legacy
-- link, so the site works whether or not this has been run yet. Safe to run
-- more than once.

-- 1. Default plan for old bookings
UPDATE public.itineraries
SET    pricing = pricing || jsonb_build_object('payment_plan', 'full')
WHERE  jsonb_typeof(pricing) = 'object'
  AND  pricing ? 'payment_status'
  AND  NOT pricing ? 'payment_plan';

-- 2a. Legacy link on a fully paid booking → balance link
UPDATE public.itineraries
SET    pricing = (pricing - 'bhutan_payments_url')
                 || jsonb_build_object('balance_payment_url', pricing->>'bhutan_payments_url')
WHERE  jsonb_typeof(pricing) = 'object'
  AND  coalesce(pricing->>'bhutan_payments_url', '') <> ''
  AND  coalesce(pricing->>'deposit_payment_url', '') = ''
  AND  coalesce(pricing->>'balance_payment_url', '') = ''
  AND  (pricing->>'payment_status' = 'fully_paid'
        OR (pricing->>'payment_status' IS NOT NULL
            AND (pricing->>'balance_due') ~ '^-?[0-9.]+$'
            AND (pricing->>'balance_due')::numeric <= 0));

-- 2b. Any remaining legacy link (not fully paid) → deposit link
UPDATE public.itineraries
SET    pricing = (pricing - 'bhutan_payments_url')
                 || jsonb_build_object('deposit_payment_url', pricing->>'bhutan_payments_url')
WHERE  jsonb_typeof(pricing) = 'object'
  AND  coalesce(pricing->>'bhutan_payments_url', '') <> ''
  AND  coalesce(pricing->>'deposit_payment_url', '') = ''
  AND  coalesce(pricing->>'balance_payment_url', '') = '';
