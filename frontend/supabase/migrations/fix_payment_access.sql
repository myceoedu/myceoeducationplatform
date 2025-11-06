-- Fix Payment Access Migration
-- This migration fixes the schema mismatch that prevents users from accessing features after payment

-- Add missing billing_status enum values
ALTER TYPE billing_status ADD VALUE IF NOT EXISTS 'trialing';
ALTER TYPE billing_status ADD VALUE IF NOT EXISTS 'incomplete';

-- Add missing columns if they don't exist
ALTER TABLE parents ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT;
ALTER TABLE parents ADD COLUMN IF NOT EXISTS subscription_end TIMESTAMPTZ;
ALTER TABLE parents ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Update default billing_status from 'trial' to 'trialing' for consistency
ALTER TABLE parents ALTER COLUMN billing_status SET DEFAULT 'trialing';

-- Update existing 'trial' records to 'trialing'
UPDATE parents SET billing_status = 'trialing' WHERE billing_status = 'trial';

-- Add index for stripe_subscription_id for faster webhook lookups
CREATE INDEX IF NOT EXISTS idx_parents_stripe_subscription_id ON parents(stripe_subscription_id);

-- Add trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_parents_updated_at ON parents;
CREATE TRIGGER update_parents_updated_at
    BEFORE UPDATE ON parents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

