import numpy as np
import pandas as pd

def generate_normal_transactions(n=1500):
    return pd.DataFrame({
        "amount": np.random.normal(2000, 500, n).clip(200, 5000),
        "transaction_per_min": np.random.normal(1, 0.5, n).clip(0, 4),
        "email_length": np.random.normal(15, 4, n).clip(8, 25),
        "same_phone_email": np.random.choice([0, 1], n, p=[0.2, 0.8]),
        "location_risk": np.random.choice([0, 1], n, p=[0.9, 0.1])
    })

def generate_fraud_transactions(n=200):
    return pd.DataFrame({
        "amount": np.random.normal(9000, 1500, n).clip(6000, 20000),
        "transaction_per_min": np.random.normal(8, 3, n).clip(4, 20),
        "email_length": np.random.normal(5, 2, n).clip(3, 10),
        "same_phone_email": np.random.choice([0, 1], n, p=[0.8, 0.2]),
        "location_risk": np.random.choice([0, 1], n, p=[0.3, 0.7])
    })

def build_dataset():
    normal = generate_normal_transactions()
    fraud = generate_fraud_transactions()

    normal["label"] = 0
    fraud["label"] = 1

    data = pd.concat([normal, fraud], ignore_index=True)
    data = data.sample(frac=1).reset_index(drop=True)

    data.to_csv("transactions.csv", index=False)
    print("Dataset created: transactions.csv, total rows:", len(data))

if __name__ == "__main__":
    build_dataset()

