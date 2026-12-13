
from pathlib import Path
import pandas as pd

from preprocessing import prepare_report_text

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATASET_PATH = PROJECT_ROOT / "Dataset" / "lost_found_reports.csv"


# Load dataset
reports = pd.read_csv(DATASET_PATH)

# Prepare text for the first three reports
for _, row in reports.head(3).iterrows():

    prepared_text = prepare_report_text(row)

    print("\nReport ID:", row["report_id"])
    print("Prepared Text:")
    print(prepared_text)
