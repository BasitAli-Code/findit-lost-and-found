
from pathlib import Path

import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    precision_recall_curve
)

import sys

PROJECT_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(PROJECT_ROOT))

from NLP.TF_IDF.preprocessing import prepare_report_text

# Locate project files

REPORTS_PATH = PROJECT_ROOT / "Dataset" / "lost_found_reports.csv"
PAIRS_PATH = PROJECT_ROOT / "Dataset" / "matching_pairs.csv"


def evaluate_tfidf():

    # Load datasets
    reports = pd.read_csv(REPORTS_PATH)
    pairs = pd.read_csv(PAIRS_PATH)

    # Prepare report text
    reports["prepared_text"] = reports.apply(
        prepare_report_text, axis=1
    )

    # Create report ID lookup
    report_texts = reports.set_index("report_id")["prepared_text"]

    # Split pairs into training and testing sets
    train_pairs, test_pairs = train_test_split(
        pairs,
        test_size=0.20,
        random_state=42,
        stratify=pairs["label"]
    )

    # Fit TF-IDF only on reports used in training pairs
    train_report_ids = set(
        train_pairs["lost_report_id"]
    ).union(
        set(train_pairs["found_report_id"])
    )

    training_texts = report_texts.loc[
        list(train_report_ids)
    ]

    vectorizer = TfidfVectorizer()
    vectorizer.fit(training_texts)

    # Function to calculate similarity for report pairs
    def get_pair_scores(data):

        lost_texts = data["lost_report_id"].map(report_texts)
        found_texts = data["found_report_id"].map(report_texts)

        lost_vectors = vectorizer.transform(lost_texts)
        found_vectors = vectorizer.transform(found_texts)

        scores = cosine_similarity(
            lost_vectors, found_vectors
        ).diagonal()

        return scores

    # Calculate training similarities
    train_scores = get_pair_scores(train_pairs)
    y_train = train_pairs["label"].to_numpy()

    # Find a decision threshold using training data only
    precision, recall, thresholds = precision_recall_curve(
        y_train, train_scores
    )

    f1_values = (
        2 * precision[:-1] * recall[:-1]
        / (precision[:-1] + recall[:-1] + 1e-10)
    )

    best_index = f1_values.argmax()
    best_threshold = thresholds[best_index]

    # Calculate testing similarities
    test_scores = get_pair_scores(test_pairs)
    y_test = test_pairs["label"].to_numpy()

    # Convert similarity scores into predictions
    y_pred = (test_scores >= best_threshold).astype(int)

    # Calculate evaluation metrics
    print("\n========== TF-IDF EVALUATION ==========")

    print("Training pairs:", len(train_pairs))
    print("Testing pairs:", len(test_pairs))

    print("Selected threshold:", round(best_threshold, 4))

    print("\nAccuracy:", round(
        accuracy_score(y_test, y_pred), 4
    ))

    print("Precision:", round(
        precision_score(y_test, y_pred, zero_division=0), 4
    ))

    print("Recall:", round(
        recall_score(y_test, y_pred, zero_division=0), 4
    ))

    print("F1-Score:", round(
        f1_score(y_test, y_pred, zero_division=0), 4
    ))


if __name__ == "__main__":
    evaluate_tfidf()
