import re
from functools import lru_cache

import pandas as pd

# Keep negations, numbers, colours and short model identifiers.
STOPWORDS = set("""
a an the i my me we our you your he she it its is am are was were be been
have has had do does did this that these those and or of to for in at on
from by with near please lost found missing item items reported
""".split())

# The lightweight FastAPI installation may not include NLTK or its corpus.
try:
    from nltk.stem import WordNetLemmatizer
    lemmatizer = WordNetLemmatizer()
    lemmatizer.lemmatize("wallets")
except (ImportError, LookupError):
    lemmatizer = None

PLURALS = {
    "wallets": "wallet", "phones": "phone", "watches": "watch",
    "keys": "key", "bags": "bag", "cards": "card", "books": "book",
    "bottles": "bottle", "laptops": "laptop", "earbuds": "earbud",
}


@lru_cache(maxsize=4096)
def lemma(word):
    if word in PLURALS:
        return PLURALS[word]
    if lemmatizer and word.endswith("s") and word.isalpha() and len(word) > 3:
        return lemmatizer.lemmatize(word, pos="n")
    return word


def clean_text(text):
    """Prepare keywords for TF-IDF only."""
    text = text.lower().replace("’", "'").replace("n't", " not")
    words = re.findall(r"[a-z0-9]+", text)
    return " ".join(lemma(word) for word in words if word not in STOPWORDS)


def prepare_report_text(row):
    fields = ("item_name", "description", "item_category", "color",
              "brand_or_material", "distinctive_features", "location")
    values = [row.get(field) for field in fields]
    return clean_text(" ".join(str(value) for value in values if pd.notna(value)))
