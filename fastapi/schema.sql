CREATE SCHEMA IF NOT EXISTS private;

CREATE TABLE IF NOT EXISTS private.lost_found_reports (
    report_id text PRIMARY KEY,
    report_type text NOT NULL CHECK (report_type IN ('lost', 'found')),
    item_category text, item_name text, description text, location text,
    date date, color text, brand_or_material text, distinctive_features text,
    preprocessed_description text
);

ALTER TABLE private.lost_found_reports
    ADD COLUMN IF NOT EXISTS phone_number text,
    ADD COLUMN IF NOT EXISTS cloudinary_public_id text,
    ADD COLUMN IF NOT EXISTS image_url text,
    ADD COLUMN IF NOT EXISTS cloudinary_public_id_2 text,
    ADD COLUMN IF NOT EXISTS image_url_2 text;
ALTER TABLE private.lost_found_reports ENABLE ROW LEVEL SECURITY;
