
from pathlib import Path

import pandas as pd
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity


# 1. Load dataset
df = pd.read_csv(Path(__file__).resolve().parents[2] / "Dataset" / "lost_found_reports.csv")


# 2. Separate lost and found reports
lost_reports = df[df["report_type"] == "lost"].copy()
found_reports = df[df["report_type"] == "found"].copy()


# 3. Load Sentence-BERT model
model = SentenceTransformer("all-MiniLM-L6-v2")


# 4. Generate embeddings for existing reports
lost_embeddings = model.encode(
    lost_reports["description"].tolist(),
    show_progress_bar=True
)

found_embeddings = model.encode(
    found_reports["description"].tolist(),
    show_progress_bar=True
)


# 5. Function to find matching reports
def find_matches(user_description, report_type):
    """Return all opposite-type reports with cosine scores in dataset order."""

    # Generate embedding for user input
    user_embedding = model.encode([user_description])

    # Select opposite category
    if report_type == "found":
        target_reports = lost_reports
        target_embeddings = lost_embeddings

    elif report_type == "lost":
        target_reports = found_reports
        target_embeddings = found_embeddings

    else:
        print("Invalid report type!")
        return

    results = target_reports.copy()
    if results.empty:
        results["similarity_score"] = pd.Series(dtype=float)
        return results

    # Calculate cosine similarity
    scores = cosine_similarity(
        user_embedding,
        target_embeddings
    )[0]

    results["similarity_score"] = scores
    return results


if __name__ == "__main__":
    report_type = input("Enter report type (lost/found): ").strip().lower()
    user_description = input("Enter item description: ").strip()
    if user_description:
        matches = find_matches(user_description, report_type)
        if matches is not None:
            print(matches[["report_id", "similarity_score"]].to_string(index=False))
    else:
        print("Please enter a valid description.")
