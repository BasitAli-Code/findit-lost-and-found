from NLP.TF_IDF.matching import find_matches as find_tfidf_matches
from NLP.BERT.matching import find_matches as find_bert_matches


def find_matches(user_description, report_type):
    tfidf_results = find_tfidf_matches(user_description, report_type)
    bert_results = find_bert_matches(user_description, report_type)

    if bert_results is None or bert_results.empty:
        return None
    if tfidf_results is None or tfidf_results.empty:
        return None

    results = tfidf_results.merge(
        bert_results[["report_id", "similarity_score"]],
        on="report_id",
        suffixes=("_tfidf", "_bert"),
    )
    results["hybrid_score"] = (
        0.5 * results["similarity_score_tfidf"]
        + 0.5 * results["similarity_score_bert"]
    )
    return results.sort_values(by="hybrid_score", ascending=False)


if __name__ == "__main__":
    report_type = input("Enter report type (lost/found): ").strip().lower()
    user_description = input("Enter item description: ").strip()

    if user_description:
        matches = find_matches(user_description, report_type)
        if matches is not None:
            print("\nMatching Reports:\n")
            print(
                matches[[
                    "report_id",
                    "similarity_score_tfidf",
                    "similarity_score_bert",
                    "hybrid_score",
                ]].to_string(index=False)
            )
    else:
        print("Please enter a valid description.")