
from sklearn.metrics.pairwise import cosine_similarity

from vectorizer import build_tfidf_matrix


def find_matches(lost_report_id):

    # Build TF-IDF matrix
    reports, vectorizer, tfidf_matrix = build_tfidf_matrix()

    # Find the lost report
    lost_report = reports[
        reports["report_id"] == lost_report_id
    ]

    if lost_report.empty:
        raise ValueError("Lost report ID not found.")

    if lost_report.iloc[0]["report_type"] != "lost":
        raise ValueError("Provided report is not a lost report.")

    # Get the lost report's vector
    lost_index = lost_report.index[0]
    lost_vector = tfidf_matrix[lost_index]

    # Select all found reports
    found_reports = reports[
        reports["report_type"] == "found"
    ]

    # Get their TF-IDF vectors
    found_indices = found_reports.index
    found_vectors = tfidf_matrix[found_indices]

    # Calculate similarity against all found reports
    scores = cosine_similarity(
        lost_vector, found_vectors
    ).flatten()

    # Attach scores to found reports
    results = found_reports[
        ["report_id", "item_name", "description", "location"]
    ].copy()

    results["similarity_score"] = scores

    # Sort all reports by similarity score
    results = results.sort_values(
        by="similarity_score",
        ascending=False
    )

    # Return all similarity scores
    return results


if __name__ == "__main__":

    lost_report_id = input("Enter Lost Report ID: ").strip().upper()

    matches = find_matches(lost_report_id)

    print(f"\nSimilarity scores for {lost_report_id}:\n")

    print(
        matches[
            ["report_id", "similarity_score"]
        ].to_string(index=False)
    )
