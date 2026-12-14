
import re


def clean_text(text):
    """
    Clean text before TF-IDF vectorization.
    """

    # Convert text to lowercase
    text = text.lower()

    # Remove punctuation and special characters
    text = re.sub(r"[^a-z0-9\s]", " ", text)

    # Remove extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text



def prepare_report_text(row):

    # Combine useful report fields
    text = " ".join([
        str(row["item_name"]),
        str(row["description"]),
        str(row["item_category"]),
        str(row["color"]),
        str(row["brand_or_material"]),
        str(row["distinctive_features"]),
        str(row["location"])
    ])

    # Clean the combined text
    return clean_text(text)

if __name__ == "__main__":

    sample_text = "I LOST my Black Wallet! Near the Computer Lab."

    cleaned_text = clean_text(sample_text)

    print("Original Text:")
    print(sample_text)

    print("\nCleaned Text:")
    print(cleaned_text)
