-- Cleanup script for prospects table
-- This script removes duplicates and keeps only 10 unique prospects
-- Handles foreign key constraints with practice_calls table

-- Step 1: First, let's see what we're working with
SELECT 
  COUNT(*) as total_prospects,
  COUNT(DISTINCT name) as unique_names,
  (SELECT COUNT(*) FROM practice_calls) as total_practice_calls
FROM prospects;

-- Step 2: Delete practice_calls for duplicate prospects (keep the first occurrence of each name)
WITH ranked_prospects AS (
  SELECT id, name, 
         ROW_NUMBER() OVER (PARTITION BY name ORDER BY created_at ASC) as rn
  FROM prospects
),
duplicate_prospect_ids AS (
  SELECT id FROM ranked_prospects WHERE rn > 1
)
DELETE FROM practice_calls 
WHERE prospect_id IN (SELECT id FROM duplicate_prospect_ids);

-- Step 3: Now delete the duplicate prospects
WITH ranked_prospects AS (
  SELECT id, name, 
         ROW_NUMBER() OVER (PARTITION BY name ORDER BY created_at ASC) as rn
  FROM prospects
)
DELETE FROM prospects 
WHERE id IN (
  SELECT id FROM ranked_prospects WHERE rn > 1
);

-- Step 4: If we still have more than 10, delete practice_calls for excess prospects
WITH excess_prospects AS (
  SELECT id,
         ROW_NUMBER() OVER (ORDER BY created_at ASC) as rn
  FROM prospects
),
excess_prospect_ids AS (
  SELECT id FROM excess_prospects WHERE rn > 10
)
DELETE FROM practice_calls 
WHERE prospect_id IN (SELECT id FROM excess_prospect_ids);

-- Step 5: Delete excess prospects (keep only first 10 by creation date)
WITH excess_prospects AS (
  SELECT id,
         ROW_NUMBER() OVER (ORDER BY created_at ASC) as rn
  FROM prospects
)
DELETE FROM prospects 
WHERE id IN (
  SELECT id FROM excess_prospects WHERE rn > 10
);

-- Step 6: Verify the cleanup
SELECT 
  COUNT(*) as total_prospects,
  COUNT(DISTINCT name) as unique_names,
  (SELECT COUNT(*) FROM practice_calls) as remaining_practice_calls
FROM prospects;

-- Step 7: List all remaining prospects
SELECT name, role, personality_type, created_at 
FROM prospects 
ORDER BY created_at;