"""Database access for standalone NLP searches outside FastAPI."""
import os
from pathlib import Path

import pandas as pd
import psycopg
from dotenv import load_dotenv


def load_candidates(report_type):
    load_dotenv(Path(__file__).resolve().parents[1] / "fastapi" / ".env")
    opposite = {"lost": "found", "found": "lost"}[report_type]
    with psycopg.connect(os.environ["SUPABASE_URL"], sslmode="require",
                         connect_timeout=5, prepare_threshold=None) as db:
        cursor = db.execute(
            """SELECT report_id, report_type, description, item_name, item_category,
                      color, brand_or_material, distinctive_features, location
               FROM private.lost_found_reports WHERE report_type = %s""",
            (opposite,),
        )
        return pd.DataFrame(cursor.fetchall(), columns=[col.name for col in cursor.description])
