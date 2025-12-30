import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
import joblib
import os

# Load historical transactions
here = os.path.dirname(__file__)
csv_path = os.path.join(here, "transactions.csv")
df = pd.read_csv(csv_path)

# Features from dataset
X = df[[
    "amount",
    "transaction_per_min",
    "email_length",
    "same_phone_email",
    "location_risk"
]].astype(float)
y = df["label"].astype(int)

# Train/val split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# Scale and train simple logistic regression
scaler = StandardScaler()
X_train_s = scaler.fit_transform(X_train)
X_test_s = scaler.transform(X_test)

model = LogisticRegression(max_iter=500)
model.fit(X_train_s, y_train)

# Evaluate
try:
    auc = roc_auc_score(y_test, model.predict_proba(X_test_s)[:,1])
    print(f"AUC: {auc:.4f}")
except Exception:
    pass

# Save artifacts
joblib.dump(model, os.path.join(here, "model.pkl"))
joblib.dump(scaler, os.path.join(here, "scaler.pkl"))

print("Saved model.pkl and scaler.pkl")
