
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

    # Calculate cosine similarity
    scores = cosine_similarity(
        user_embedding,
        target_embeddings
    )[0]

    # Get top 3 matching reports
    top_indices = scores.argsort()[::-1][:3]

    print("\n" + "=" * 60)
    print("TOP 3 MATCHING REPORTS")
    print("=" * 60)

    for rank, index in enumerate(top_indices, start=1):

        report = target_reports.iloc[index]

        print(f"\nMatch #{rank}")
        print("-" * 40)

        print("Report ID:", report["report_id"])
        print("Item:", report["item_name"])
        print("Description:", report["description"])
        print("Location:", report["location"])
        print("Color:", report["color"])

        print("Similarity Score:", round(scores[index], 4))


# 6. Take input from user
report_type = input(
    "Enter report type (lost/found): "
).strip().lower()

user_description = input(
    "Enter item description: "
).strip()


# 7. Find matching reports
if user_description:
    find_matches(user_description, report_type)
else:
    print("Please enter a valid description.")
