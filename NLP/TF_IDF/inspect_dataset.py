
from pathlib import Path
import pandas as pd

# Locate the main repository directory
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# Dataset paths
REPORTS_PATH = PROJECT_ROOT / "Dataset" / "lost_found_reports.csv"
PAIRS_PATH = PROJECT_ROOT / "Dataset" / "matching_pairs.csv"


def inspect_dataset():

    # Load CSV files
    reports = pd.read_csv(REPORTS_PATH)
    pairs = pd.read_csv(PAIRS_PATH)

    print("\n========== REPORT DATASET ==========")

    print("Shape:", reports.shape)
    print("Columns:", reports.columns.tolist())

    print("\nMissing values:")
    print(reports.isnull().sum())

    print("\nReport type distribution:")
    print(reports["report_type"].value_counts())

    print("\nDuplicate report IDs:")
    print(reports["report_id"].duplicated().sum())

    print("\nSample reports:")
    print(
        reports[
            ["report_id", "report_type", "item_name", "description"]
        ].head(3).to_string(index=False)
    )

    print("\n========== MATCHING PAIRS ==========")

    print("Shape:", pairs.shape)

    print("\nLabel distribution:")
    print(pairs["label"].value_counts().sort_index())

    print("\nDuplicate pairs:")
    print(pairs.duplicated().sum())

    # Verify that every pair references an existing report
    valid_ids = set(reports["report_id"])

    invalid_lost = (~pairs["lost_report_id"].isin(valid_ids)).sum()
    invalid_found = (~pairs["found_report_id"].isin(valid_ids)).sum()

    print("\nInvalid lost report IDs:", invalid_lost)
    print("Invalid found report IDs:", invalid_found)


if __name__ == "__main__":
    inspect_dataset()
