from sentence_transformers import SentenceTransformer
from similarity import calculate_similarity

# Load pretrained model
model = SentenceTransformer("all-MiniLM-L6-v2")

# Example sentences
sentence1 = "I lost my black mobile phone near the university cafeteria."

sentence2 = "A black smartphone was found outside the canteen."

# Generate embeddings
embedding1 = model.encode(sentence1)
embedding2 = model.encode(sentence2)

# Calculate similarity
score = calculate_similarity(embedding1, embedding2)

print("Sentence 1:", sentence1)
print("Sentence 2:", sentence2)

print("\nCosine Similarity Score:", score)