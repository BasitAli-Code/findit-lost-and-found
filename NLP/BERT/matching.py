import pandas as pd
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity


# 1. Load dataset
df = pd.read_csv("../../dataset/lost_found_reports.csv")


# 2. Separate lost and found reports
lost_reports = df[df["report_type"] == "lost"].copy()
found_reports = df[df["report_type"] == "found"].copy()


# 3. Load Sentence-BERT model
model = SentenceTransformer("all-MiniLM-L6-v2")


# 4. Generate embeddings for found reports
found_embeddings = model.encode(
    found_reports["description"].tolist(),
    show_progress_bar=True
)


# 5. Generate embeddings for lost reports
lost_embeddings = model.encode(
    lost_reports["description"].tolist(),
    show_progress_bar=True
)


# 6. Calculate similarity between all lost and found reports
similarity_matrix = cosine_similarity(
    lost_embeddings,
    found_embeddings
)


# 7. Display top 5 matches for each lost report
for i, (_, lost_report) in enumerate(lost_reports.iterrows()):

    scores = similarity_matrix[i]

    top_indices = scores.argsort()[::-1][:5]

    print("\n" + "=" * 60)
    print("Lost Report:", lost_report["report_id"])
    print("Item:", lost_report["item_name"])
    print("Description:", lost_report["description"])

    print("\nTop 5 Potential Matches:")

    for index in top_indices:

        found_report = found_reports.iloc[index]

        print("\nFound Report:", found_report["report_id"])
        print("Item:", found_report["item_name"])
        print("Description:", found_report["description"])
        print("Similarity Score:", round(scores[index], 4))