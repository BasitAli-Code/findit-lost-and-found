
from pathlib import Path
import pandas as pd

from sklearn.feature_extraction.text import TfidfVectorizer

from NLP.TF_IDF.preprocessing import prepare_report_text


PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATASET_PATH = PROJECT_ROOT / "Dataset" / "lost_found_reports.csv"


def build_tfidf_matrix(reports=None):

    if reports is None:
        reports = pd.read_csv(DATASET_PATH)
    reports = reports.reset_index(drop=True).fillna('')

    # Prepare text for every report
    reports["prepared_text"] = reports.apply(
        prepare_report_text, axis=1
    )

    texts = reports["prepared_text"]
    # A frequency cutoff can remove every term in tiny or identical reports.
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2), sublinear_tf=True, min_df=1,
        max_df=0.95 if len(texts) > 1 else 1.0,
        token_pattern=r"(?u)\b\w+\b",
    )
    if not texts.str.len().any():
        vectorizer.set_params(vocabulary={"__empty__": 0})
    try:
        tfidf_matrix = vectorizer.fit_transform(texts)
    except ValueError as exc:
        if "After pruning" not in str(exc):
            raise
        vectorizer.set_params(max_df=1.0)
        tfidf_matrix = vectorizer.fit_transform(texts)

    return reports, vectorizer, tfidf_matrix


if __name__ == "__main__":

    reports, vectorizer, tfidf_matrix = build_tfidf_matrix()

    print("Total Reports:", len(reports))
    print("Vocabulary Size:", len(vectorizer.get_feature_names_out()))

    print("TF-IDF Matrix Shape:", tfidf_matrix.shape)

    print("\nFirst 10 Vocabulary Words:")
    print(vectorizer.get_feature_names_out()[:10])

    print("\nFirst Report Vector:")
    print(tfidf_matrix[0].toarray())
