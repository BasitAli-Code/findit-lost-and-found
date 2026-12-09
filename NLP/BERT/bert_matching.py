from sentence_transformers import SentenceTransformer

# Load pretrained Sentence-BERT model
model = SentenceTransformer("all-MiniLM-L6-v2")

# Two example sentences
sentence1 = "I lost my black mobile phone near the university cafeteria."

sentence2 = "A black smartphone was found outside the canteen."

# Generate embeddings
embedding1 = model.encode(sentence1)
embedding2 = model.encode(sentence2)

# Display results
print("First embedding:")
print(embedding1)

print("\nSecond embedding:")
print(embedding2)

print("\nEmbedding dimensions:")
print(len(embedding1))
print(len(embedding2))
