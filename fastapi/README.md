# FindIt API

From the repository root, use Python with the virtual environment activated.

1. Run fastapi/schema.sql in the Supabase SQL editor. It creates the table or extends the original dataset schema and enables row-level security. Use a backend PostgreSQL role with access to the table.
2. For an empty table, import Dataset/lost_found_reports_supabase.csv into private.lost_found_reports. Leave empty values null. If the original rows are already present, skip importing them again.
3. Set SUPABASE_URL in fastapi/.env to the Supabase PostgreSQL connection URI. Keep it server-side.
4. Run the following from the repository root.

    python -m pip install -r fastapi/requirements.txt
    python -m uvicorn main:app --app-dir fastapi --reload

Start the frontend in another terminal with npm run dev from frontend. Vite proxies /api to port 8000.

Run local checks from the repository root in PowerShell with the virtual environment active.

    $env:PYTHONPATH = (Get-Location).Path
    python fastapi/test_reports.py

POST /api/reports/lost and /api/reports/found take form fields. GET /api/reports/{id} returns the report. POST /api/match accepts JSON like {"reportId":"L001"}. Both submission and lookup score opposite-type database reports with TF-IDF and MiniLM. The API returns up to five matches with an equal-weight average of at least 0.35 in similarity_score. The component scores are similarity_score_tfidf and similarity_score_bert. The threshold is a starting point. Match results include phone numbers and the endpoints have no authentication. Restrict access before using real contact information publicly.

The first search with candidates may download all-MiniLM-L6-v2. To run a standalone database search from the repository root, use either command.

    python -m NLP.BERT.matching
    python -m NLP.Hybrid.hybird_matcher

## Optional Cloudinary photos

Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in fastapi/.env and restart FastAPI. Keep frontend/.env limited to public VITE_API_BASE_URL=/api. No upload preset is required.

Upload Photo immediately uploads to Cloudinary. Submitting the report saves the verified IDs and URLs. Removing a preview or abandoning a form leaves the uploaded asset in Cloudinary. Before public deployment restrict and rate-limit the signing endpoint and configure upload restrictions in Cloudinary.
