import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


def calculate_similarity(embedding1, embedding2):

    embedding1 = np.array(embedding1).reshape(1, -1)
    embedding2 = np.array(embedding2).reshape(1, -1)

    score = cosine_similarity(embedding1, embedding2)

    return float(score[0][0])