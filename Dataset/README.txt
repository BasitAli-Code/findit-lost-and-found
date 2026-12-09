University Lost and Found NLP Dataset
=======================================

Files
-----
1. lost_found_reports.csv
   400 reports total: 200 lost and 200 found.

2. matching_pairs.csv
   800 labeled lost/found pairs: 200 positive and 600 negative.

Report columns
--------------
report_id: Unique report identifier. L### identifies a lost report; F### identifies a found report.
report_type: lost or found.
item_category: General category of the item.
item_name: Item wording used in the report.
description: Original natural-language report description.
location: Reported campus location.
date: ISO-format date (YYYY-MM-DD).
color: Item color.
brand_or_material: Brand or material attribute.
distinctive_features: Descriptive identifying feature.
preprocessed_description: Lowercased description with punctuation and repeated whitespace normalized.
  Important attributes and negation are not deliberately removed.

Matching-pair columns
---------------------
lost_report_id: ID of the lost report.
found_report_id: ID of the found report.
label: 1 means the pair was generated as a match; 0 means different generated item instances.

Important limitations
---------------------
This is a synthetic starter dataset, not real university data. The positive pairs were generated from shared item attributes and a shared item-instance template. Negative pairs are different generated instances, but this dataset is not a substitute for human-annotated real-world reports.

Use it to build and debug your pipeline. Before reporting final academic performance, create a held-out test set grouped by underlying item instance, inspect labels manually, and add realistic hard negatives. Do not interpret similarity scores as probabilities that two physical objects are identical.
