-- Script to delete all prospects from Supabase
-- This script handles foreign key constraints properly

-- Step 1: Check current foreign key constraint
SELECT 
    tc.constraint_name, 
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
    JOIN information_schema.referential_constraints AS rc
      ON tc.constraint_name = rc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name = 'practice_calls'
  AND kcu.column_name = 'prospect_id';

-- Step 2: Drop the existing foreign key constraint if it exists
ALTER TABLE practice_calls 
DROP CONSTRAINT IF EXISTS practice_calls_prospect_id_fkey;

-- Step 3: Add the foreign key constraint with CASCADE delete behavior
ALTER TABLE practice_calls 
ADD CONSTRAINT practice_calls_prospect_id_fkey 
FOREIGN KEY (prospect_id) 
REFERENCES prospects(id) 
ON DELETE CASCADE;

-- Step 4: Show current data before deletion
SELECT 
  'Before deletion:' as status,
  (SELECT COUNT(*) FROM prospects) as total_prospects,
  (SELECT COUNT(*) FROM practice_calls) as total_practice_calls;

-- Step 5: Delete all prospects (this will cascade to practice_calls)
DELETE FROM prospects;

-- Step 6: Verify deletion
SELECT 
  'After deletion:' as status,
  (SELECT COUNT(*) FROM prospects) as total_prospects,
  (SELECT COUNT(*) FROM practice_calls) as total_practice_calls;

-- Step 7: Reset the auto-increment sequences if needed (optional)
-- This ensures new prospects start with clean IDs
-- Note: Supabase uses UUIDs by default, so this may not be necessary
-- but included for completeness

SELECT 'Cleanup completed successfully!' as result;