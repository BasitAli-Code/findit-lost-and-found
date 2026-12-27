
from sklearn.metrics.pairwise import cosine_similarity

from NLP.TF_IDF.vectorizer import build_tfidf_matrix


def find_matches(user_description, report_type, reports=None):
    """Return all opposite-type reports with cosine scores in dataset order."""

    # Build TF-IDF matrix
    reports, vectorizer, tfidf_matrix = build_tfidf_matrix(reports)

    # Clean and transform user description using the same TF-IDF vectorizer
    from NLP.TF_IDF.preprocessing import clean_text

    cleaned_description = clean_text(user_description)
    user_vector = vectorizer.transform([cleaned_description])

    # Select opposite category
    if report_type == "found":
        target_reports = reports[reports["report_type"] == "lost"]

    elif report_type == "lost":
        target_reports = reports[reports["report_type"] == "found"]

    else:
        print("Invalid report type!")
        return

    if target_reports.empty:
        return target_reports.assign(similarity_score=0.0)

    # Get target report vectors
    target_indices = target_reports.index
    target_vectors = tfidf_matrix[target_indices]

    # Calculate cosine similarity
    scores = cosine_similarity(
        user_vector,
        target_vectors
    )[0]

    # Attach similarity scores
    results = target_reports.copy()
    results["similarity_score"] = scores

    return results


if __name__ == "__main__":

    report_type = input("Enter report type (lost/found): ").strip().lower()
    user_description = input("Enter item description: ").strip()

    if user_description:
        matches = find_matches(user_description, report_type)

        if matches is not None:
            print(
                matches[
                    ["report_id", "similarity_score"]
                ].to_string(index=False)
            )
    else:
        print("Please enter a valid description.")
