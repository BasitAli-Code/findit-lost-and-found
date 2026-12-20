
from sklearn.metrics.pairwise import cosine_similarity

from NLP.TF_IDF.vectorizer import build_tfidf_matrix


def calculate_similarity(lost_report_id, found_report_id):

    # Build TF-IDF matrix
    reports, vectorizer, tfidf_matrix = build_tfidf_matrix()

    # Find the row index of both reports
    lost_index = reports.index[
        reports["report_id"] == lost_report_id
    ][0]

    found_index = reports.index[
        reports["report_id"] == found_report_id
    ][0]

    # Get the numerical vectors
    lost_vector = tfidf_matrix[lost_index]
    found_vector = tfidf_matrix[found_index]

    # Calculate cosine similarity
    score = cosine_similarity(
        lost_vector, found_vector
    )[0][0]

    return score


if __name__ == "__main__":

    score = calculate_similarity("L001", "F001")

    print("Lost Report: L001")
    print("Found Report: F001")
    print("Cosine Similarity:", round(score, 4))
