from functools import lru_cache

import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity


def prepare_bert_text(report):
    """Keep the original sentence and append only available report details."""
    if isinstance(report, str):
        return " ".join(report.split())

    labels = {
        "description": "",
        "item_name": "The item is ",
        "item_category": "The category is ",
        "color": "The color is ",
        "brand_or_material": "The brand or material is ",
        "distinctive_features": "Distinctive features include ",
        "location": "The location is ",
    }
    sentences = []
    for field, label in labels.items():
        value = report.get(field)
        if pd.isna(value):
            continue
        text = " ".join(str(value).split())
        if text:
            sentences.append(label + text + ("" if text.endswith((".", "!", "?")) else "."))
    return " ".join(sentences)


@lru_cache(maxsize=1)
def get_model():
    from sentence_transformers import SentenceTransformer
    return SentenceTransformer("all-MiniLM-L6-v2")


@lru_cache(maxsize=2)
def encode_candidates(texts):
    # Reuse embeddings only while the ordered candidate texts are unchanged.
    return get_model().encode(list(texts), show_progress_bar=False)


def find_matches(user_description, report_type, reports=None):
    """Accept a raw query or a report with its original description."""
    if report_type not in ("lost", "found"):
        return None
    if reports is None:
        from NLP.db_reports import load_candidates
        reports = load_candidates(report_type)
    opposite = "found" if report_type == "lost" else "lost"
    results = reports[reports["report_type"] == opposite].copy()
    if results.empty:
        return results.assign(similarity_score=0.0)

    texts = tuple(results.apply(prepare_bert_text, axis=1))
    query = get_model().encode([prepare_bert_text(user_description)])
    results["similarity_score"] = cosine_similarity(query, encode_candidates(texts))[0]
    return results


if __name__ == "__main__":
    if not __package__:
        import sys
        from pathlib import Path

        sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

    report_type = input("Enter report type (lost/found): ").strip().lower()
    user_description = input("Enter item description: ").strip()
    if user_description:
        matches = find_matches(user_description, report_type)
        if matches is not None:
            print(matches[["report_id", "similarity_score"]].to_string(index=False))
    else:
        print("Please enter a valid description.")
