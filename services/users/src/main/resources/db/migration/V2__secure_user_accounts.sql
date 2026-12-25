ALTER TABLE users RENAME COLUMN display_name TO name;
ALTER TABLE users ADD COLUMN password_hashed VARCHAR(100);
ALTER TABLE users ADD COLUMN date_created TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'USER';

-- Existing accounts have no known password. Require a password-reset process;
-- this sentinel is intentionally not a valid BCrypt hash.
UPDATE users SET password_hashed = '!RESET_REQUIRED!' WHERE password_hashed IS NULL;
UPDATE users SET date_created = CURRENT_TIMESTAMP WHERE date_created IS NULL;

ALTER TABLE users ALTER COLUMN password_hashed SET NOT NULL;
ALTER TABLE users ALTER COLUMN date_created SET NOT NULL;
