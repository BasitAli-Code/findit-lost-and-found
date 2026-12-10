import pandas as pd

# Load the dataset
df = pd.read_csv("../../dataset/lost_found_reports.csv")

# Display dataset information
print("Dataset Shape:")
print(df.shape)

print("\nColumn Names:")
print(df.columns.tolist())

print("\nFirst 5 Records:")
print(df.head())

print("\nReport Types:")
print(df["report_type"].value_counts())